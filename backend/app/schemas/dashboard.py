"""
Pydantic schemas for the Dashboard endpoint.
"""

from typing import Optional, Dict
from datetime import datetime
from pydantic import BaseModel


class RecentJDUpload(BaseModel):
    id: str
    filename: str
    uploaded_at: datetime
    post_count: int


class RecentScreeningRun(BaseModel):
    id: str
    job_profile_id: str
    job_profile_title: str
    status: str
    total_candidates: int
    processed_count: int
    failed_count: int
    started_at: datetime
    completed_at: Optional[datetime] = None
    # Stopped/crashed runs: candidates the run never reached (what Resume screens).
    remaining_candidates: Optional[int] = None


class ProfileOverview(BaseModel):
    """One job profile's own numbers for the Home list -- never summed across profiles."""
    id: str
    title: str
    method_of_recruitment: Optional[str] = None
    candidate_count: int
    status_counts: Dict[str, int]
    last_activity: datetime
    # Set while a screening run is in progress.
    active_run: Optional[RecentScreeningRun] = None


class DashboardSummary(BaseModel):
    total_job_profiles: int
    total_candidates: int
    candidates_by_status: Dict[str, int]
    recent_jd_uploads: list[RecentJDUpload]
    recent_screening_runs: list[RecentScreeningRun]
    job_profiles: list[ProfileOverview] = []
