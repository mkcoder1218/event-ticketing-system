import { Calendar, PlusCircle, Send } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Badge, type BadgeVariant } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card, CardContent } from '../../../components/ui/Card';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ErrorState } from '../../../components/ui/ErrorState';
import { Modal } from '../../../components/ui/Modal';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Skeleton } from '../../../components/ui/Skeleton';
import { Toast } from '../../../components/ui/Toast';
import type { EventStatus, PublicEvent } from '../../events/types';
import {
  formatEventDate,
  formatTicketPrice,
} from '../../events/utils/formatters';
import { useMyEvents, usePublishEvent } from '../hooks/useOrganizerEvents';

const STATUS_BADGE: Record<EventStatus, BadgeVariant> = {
  published: 'success',
  draft: 'warning',
  cancelled: 'danger',
};

type StatusFilter = 'all' | EventStatus;

export function OrganizerEventsPage() {
  const navigate = useNavigate();
  const { data: events, isLoading, isError, error, refetch } = useMyEvents();
  const publishEvent = usePublishEvent();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [publishTarget, setPublishTarget] = useState<PublicEvent | null>(null);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'danger';
    message: string;
  } | null>(null);

  const filteredEvents = useMemo(() => {
    if (!events) {
      return [];
    }
    if (statusFilter === 'all') {
      return events;
    }
    return events.filter((event) => event.status === statusFilter);
  }, [events, statusFilter]);

  async function handleConfirmPublish() {
    if (!publishTarget || publishEvent.isPending) {
      return;
    }

    setFeedback(null);
    try {
      const published = await publishEvent.mutateAsync(publishTarget.slug);
      setPublishTarget(null);
      setFeedback({
        variant: 'success',
        message: `"${published.title}" is now published and visible to attendees.`,
      });
    } catch (err) {
      setPublishTarget(null);
      setFeedback({
        variant: 'danger',
        message:
          err instanceof Error ? err.message : 'Unable to publish event.',
      });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Events"
        description="View, edit, and publish events owned by your organizer account."
        actions={
          <Button
            onClick={() => navigate('/organizer/events/new')}
            leftIcon={<PlusCircle className="w-4 h-4" aria-hidden="true" />}
          >
            Create Event
          </Button>
        }
      />

      {feedback ? (
        <Toast
          variant={feedback.variant}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      ) : null}

      <div
        role="tablist"
        aria-label="Filter events by status"
        className="flex flex-wrap items-center gap-2"
      >
        {(['all', 'published', 'draft', 'cancelled'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={statusFilter === tab}
            onClick={() => setStatusFilter(tab)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium capitalize transition-colors duration-120 cursor-pointer ${
              statusFilter === tab
                ? 'bg-navy text-white'
                : 'bg-surface-card border border-outline-variant text-ink-muted hover:text-ink'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
      ) : isError ? (
        <ErrorState
          title="Unable to load your events"
          message={error.message}
          onRetry={() => void refetch()}
        />
      ) : filteredEvents.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<Calendar className="w-5 h-5" aria-hidden="true" />}
              title={
                statusFilter === 'all'
                  ? 'No events created yet'
                  : `No ${statusFilter} events`
              }
              description={
                statusFilter === 'all'
                  ? 'Create your first draft event to get started.'
                  : 'Try switching status filters or create a new event.'
              }
              action={
                <Button onClick={() => navigate('/organizer/events/new')}>
                  Create Event
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-outline-variant bg-surface-low text-xs font-medium text-ink-muted">
                <tr>
                  <th className="px-6 py-3">Event Title</th>
                  <th className="px-6 py-3">Venue &amp; Date</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Price</th>
                  <th className="px-6 py-3">Sold / Cap</th>
                  <th className="px-6 py-3">Checked In</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filteredEvents.map((event) => (
                  <tr key={event.id} className="hover:bg-surface-low/50">
                    <td className="px-6 py-4 font-medium text-ink">
                      <div>{event.title}</div>
                      <div className="font-mono text-xs text-ink-muted">
                        /{event.slug}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-ink-muted">
                      <div>{event.venue_name}</div>
                      <div className="text-xs tabular-nums">
                        {formatEventDate(event.starts_at)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={STATUS_BADGE[event.status]}>
                        <span className="capitalize">{event.status}</span>
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-ink tabular-nums">
                      {formatTicketPrice(event.ticket_price, event.currency)}
                    </td>
                    <td className="px-6 py-4 text-ink-muted tabular-nums">
                      {event.tickets_sold} / {event.ticket_quantity}
                    </td>
                    <td className="px-6 py-4 text-ink-muted tabular-nums">
                      {event.checked_in_count}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-3">
                        {event.status === 'draft' ? (
                          <button
                            type="button"
                            onClick={() => setPublishTarget(event)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#15803D] hover:underline cursor-pointer"
                          >
                            <Send className="w-3 h-3" aria-hidden="true" />
                            <span>Publish</span>
                          </button>
                        ) : null}
                        {event.status === 'published' ? (
                          <Link
                            to={`/events/${event.slug}`}
                            className="text-xs font-medium text-ink-muted hover:text-ink hover:underline"
                          >
                            Public View
                          </Link>
                        ) : null}
                        <Link
                          to={`/organizer/events/${event.slug}/edit`}
                          className="text-xs font-medium text-brand hover:underline"
                        >
                          {event.status === 'cancelled' ? 'View' : 'Edit'}
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        isOpen={Boolean(publishTarget)}
        onClose={() => {
          if (!publishEvent.isPending) {
            setPublishTarget(null);
          }
        }}
        title="Publish event?"
        description={
          publishTarget
            ? `Publishing "${publishTarget.title}" will make it visible on public discovery pages and open for ticket purchases.`
            : undefined
        }
      >
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            disabled={publishEvent.isPending}
            onClick={() => setPublishTarget(null)}
          >
            Cancel
          </Button>
          <Button
            isLoading={publishEvent.isPending}
            onClick={() => void handleConfirmPublish()}
          >
            Confirm Publish
          </Button>
        </div>
      </Modal>
    </div>
  );
}
