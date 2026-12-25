import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

import { Card, CardContent } from '../../../components/ui/Card';
import { PageHeader } from '../../../components/ui/PageHeader';
import { EventForm } from '../components/EventForm';
import { useCreateEvent } from '../hooks/useOrganizerEvents';
import type { EventWritePayload } from '../types';

export function CreateEventPage() {
  const navigate = useNavigate();
  const createEvent = useCreateEvent();

  async function handleCreate(payload: EventWritePayload) {
    const created = await createEvent.mutateAsync(payload);
    navigate(`/organizer/events/${created.slug}/edit`, {
      replace: true,
      state: { created: true },
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/organizer/events"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to My Events</span>
        </Link>
      </div>

      <PageHeader
        title="Create Event"
        description="New events are created as drafts. You can review and publish once details are finalized."
      />

      <Card>
        <CardContent>
          <EventForm
            submitLabel="Create Draft Event"
            isSubmitting={createEvent.isPending}
            onSubmitPayload={handleCreate}
          />
        </CardContent>
      </Card>
    </div>
  );
}
