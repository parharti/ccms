"""
Dashboard endpoint.

HR flow Step 10: aggregates everything already stored -- total profiles,
candidates per stage, recent JD uploads, and screening run history --
nothing new is computed here, it's purely a read/aggregation over
existing data.
"""

from datetime import datetime

from sqlalchemy import func
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.job_profile import JobProfile, JDUpload
from app.models.candidate import Candidate
from app.models.screening_run import ScreeningRun
from app.schemas.dashboard import DashboardSummary, ProfileOverview, RecentJDUpload, RecentScreeningRun
from app.routers.screening import _remaining_candidate_ids
from app.services.auth_service import get_current_hr_user

router = APIRouter(prefix="/dashboard", tags=["dashboard"], dependencies=[Depends(get_current_hr_user)])

# Every possible candidate status, so the dashboard always shows all four
# buckets (with a 0 count) even if a profile has no candidates in that
# bucket yet, rather than omitting it entirely.
KNOWN_CANDIDATE_STATUSES = ["eligible", "not_eligible", "needs_review", "not_evaluated"]


@router.get("/summary", response_model=DashboardSummary)
def get_dashboard_summary(db: Session = Depends(get_db)):
    total_job_profiles = db.query(JobProfile).filter(JobProfile.is_active == True).count()  # noqa: E712
    total_candidates = db.query(Candidate).count()

    status_counts_raw = (
        db.query(Candidate.status, func.count(Candidate.id))
        .group_by(Candidate.status)
        .all()
    )
    status_counts = {status: 0 for status in KNOWN_CANDIDATE_STATUSES}
    for status, count in status_counts_raw:
        status_counts[status] = count

    recent_uploads = (
        db.query(JDUpload)
        .order_by(JDUpload.uploaded_at.desc())
        .limit(10)
        .all()
    )
    recent_jd_uploads = [
        RecentJDUpload(
            id=upload.id,
            filename=upload.filename,
            uploaded_at=upload.uploaded_at,
            post_count=len(upload.job_profiles),
        )
        for upload in recent_uploads
    ]

    recent_runs = (
        db.query(ScreeningRun)
        .order_by(ScreeningRun.started_at.desc())
        .limit(10)
        .all()
    )
    recent_screening_runs = [
        RecentScreeningRun(
            id=run.id,
            job_profile_id=run.job_profile_id,
            job_profile_title=run.job_profile.title if run.job_profile else "(deleted profile)",
            status=run.status,
            total_candidates=run.total_candidates,
            processed_count=run.processed_count,
            failed_count=run.failed_count,
            started_at=run.started_at,
            completed_at=run.completed_at,
            remaining_candidates=(
                len(_remaining_candidate_ids(db, run)) if run.status in ("stopped", "failed") and _remaining_candidate_ids(db, run) else None
            ),
        )
        for run in recent_runs
    ]

    # Per-profile overview for Home: each job's own counts and last activity.
    profiles = db.query(JobProfile).filter(JobProfile.is_active == True).all()  # noqa: E712
    counts_raw = (
        db.query(Candidate.job_profile_id, Candidate.status, func.count(Candidate.id))
        .group_by(Candidate.job_profile_id, Candidate.status)
        .all()
    )
    by_profile: dict[str, dict[str, int]] = {}
    for pid, status, count in counts_raw:
        by_profile.setdefault(pid, {s: 0 for s in KNOWN_CANDIDATE_STATUSES})[status] = count
    overviews = []
    for prof in profiles:
        runs = (
            db.query(ScreeningRun)
            .filter(ScreeningRun.job_profile_id == prof.id)
            .order_by(ScreeningRun.started_at.desc())
            .all()
        )
        counts = by_profile.get(prof.id, {s: 0 for s in KNOWN_CANDIDATE_STATUSES})
        active = next((r for r in runs if r.status in ("running", "stopping")), None)
        overviews.append(
            ProfileOverview(
                id=prof.id,
                title=prof.title,
                method_of_recruitment=prof.method_of_recruitment,
                candidate_count=sum(counts.values()),
                status_counts=counts,
                last_activity=runs[0].started_at if runs else (getattr(prof, "created_at", None) or datetime.min),
                active_run=(
                    RecentScreeningRun(
                        id=active.id, job_profile_id=prof.id, job_profile_title=prof.title, status=active.status,
                        total_candidates=active.total_candidates, processed_count=active.processed_count,
                        failed_count=active.failed_count, started_at=active.started_at, completed_at=active.completed_at,
                    )
                    if active else None
                ),
            )
        )
    overviews.sort(key=lambda o: o.last_activity, reverse=True)

    return DashboardSummary(
        total_job_profiles=total_job_profiles,
        total_candidates=total_candidates,
        candidates_by_status=status_counts,
        recent_jd_uploads=recent_jd_uploads,
        recent_screening_runs=recent_screening_runs,
        job_profiles=overviews,
    )
