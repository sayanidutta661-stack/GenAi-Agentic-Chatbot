import React from 'react';
import { Award, ShieldCheck } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { authSessionService } from '../../services/authSessionService';

export const InternsCertificatesPage: React.FC = () => {
  const session = authSessionService.getSession();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Award className="w-6 h-6 text-orange-400" aria-hidden="true" />
          <span>Verified Credentials & Certificates</span>
        </h1>
        <p className="text-xs text-gray-400 mt-1">
          Certificates issued to your account will appear here with their verification details.
        </p>
      </div>

      <Card className="max-w-3xl mx-auto p-8 text-center">
        <ShieldCheck className="w-10 h-10 text-gray-500 mx-auto mb-3" />
        <h3 className="text-base font-bold text-white">No certificates issued yet</h3>
        <p className="text-xs text-gray-400 mt-2">
          There are no certificates associated with {session.name}'s account.
        </p>
      </Card>
    </div>
  );
};
