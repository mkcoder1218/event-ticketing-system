import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card, CardContent, CardHeader } from '../../../components/ui/Card';
import { PageHeader } from '../../../components/ui/PageHeader';
import { useAuth } from '../../auth/hooks/useAuth';

export function DoorStaffProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        title="Door Staff Profile"
        description="Your authenticated gate staff account details from /api/auth/me/."
        actions={<Badge variant="brand">Door Staff</Badge>}
      />

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-ink">Account Details</h2>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between gap-4 py-2 border-b border-outline-variant">
            <span className="text-ink-muted">Username</span>
            <span className="font-medium text-ink">{user.username}</span>
          </div>
          <div className="flex justify-between gap-4 py-2 border-b border-outline-variant">
            <span className="text-ink-muted">Email</span>
            <span className="font-medium text-ink">{user.email}</span>
          </div>
          <div className="flex justify-between gap-4 py-2 border-b border-outline-variant">
            <span className="text-ink-muted">Name</span>
            <span className="font-medium text-ink">
              {[user.first_name, user.last_name].filter(Boolean).join(' ') ||
                '—'}
            </span>
          </div>
          <div className="flex justify-between gap-4 py-2">
            <span className="text-ink-muted">Role</span>
            <span className="font-mono text-xs text-ink">{user.role}</span>
          </div>
        </CardContent>
      </Card>

      <Button
        variant="danger"
        size="lg"
        onClick={() => {
          logout();
          navigate('/', { replace: true });
        }}
        leftIcon={<LogOut className="w-4 h-4" aria-hidden="true" />}
        className="w-full sm:w-auto"
      >
        Sign Out of Gate Console
      </Button>
    </div>
  );
}
