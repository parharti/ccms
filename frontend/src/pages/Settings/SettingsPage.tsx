import { ORG_NAME } from '../../lib/branding';
import React from 'react';
import { Info, LogOut, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import TemplateManager from '../../components/TemplateManager';
import { displayName, initials } from '../../lib/user';

export const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <div className="stack-lg">
      <div className="page-head"><div><h2>Preferences</h2><p>Your account and department sheet templates.</p></div></div>
      <div className="pref-row">
        <section className="card card-pad stack">
          <h2 className="card-title"><User className="ic" />Account</h2>
          <div className="row" style={{ gap: 14, flexWrap: 'nowrap' }}>
            <span className="avatar avatar-lg">{initials(user?.email)}</span>
            <div style={{ minWidth: 0 }}>
              <p className="strong">{displayName(user?.email)}</p>
              <p className="small muted">{user?.email}</p>
              <p className="small muted">HR reviewer</p>
            </div>
          </div>
          <button className="btn btn-danger" type="button" style={{ alignSelf: 'flex-start' }} onClick={() => logout()}><LogOut className="ic" />Sign out</button>
        </section>
        <section className="card card-pad stack">
          <h2 className="card-title"><Info className="ic" />About</h2>
          <p className="small"><span className="strong">RecruitAI Validator</span> <span className="muted">· version 0.2.0</span></p>
          <p className="small muted">{ORG_NAME}'s recruitment screening system. It turns a JD into screening criteria, checks every candidate against them, and lets HR review, override and export the results.</p>
        </section>
      </div>
      <TemplateManager />
    </div>
  );
};

export default SettingsPage;
