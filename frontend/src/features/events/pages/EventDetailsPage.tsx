import { ArrowLeft, Ticket } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';

import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ErrorState } from '../../../components/ui/ErrorState';
import { useAuth } from '../../auth/hooks/useAuth';
import { useCreatePurchase } from '../../purchases/hooks/usePurchases';
import { useEventDetail } from '../hooks/useEventDetail';
import { isDemoEvent } from '../data/demoEvents';
import { EventDetailContent } from '../components/EventDetailContent';
import { EventTicketPanel } from '../components/EventTicketPanel';
import { EventDetailSkeleton } from '../components/EventDetailSkeleton';


export function EventDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { data: event, isLoading, isError, error, refetch } =
    useEventDetail(slug);
  const createPurchase = useCreatePurchase();

  const [quantity, setQuantity] = useState<number>(1);
  const [quantityError, setQuantityError] = useState<string | null>(null);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);

  function updateQuantity(nextValue: number, maxCapacity: number) {
    setPurchaseError(null);
    if (!Number.isInteger(nextValue) || nextValue < 1) {
      setQuantity(1);
      setQuantityError('Quantity must be at least 1.');
      return;
    }
    if (nextValue > maxCapacity) {
      setQuantity(maxCapacity);
      setQuantityError(`Quantity cannot exceed event capacity (${maxCapacity}).`);
      return;
    }
    setQuantityError(null);
    setQuantity(nextValue);
  }

  async function handleStartPurchase() {
    if (!event || isDemoEvent(event) || event.status !== 'published' || event.ticket_quantity < 1) {
      return;
    }

    setPurchaseError(null);

    if (!isAuthenticated || !user) {
      navigate('/login', { state: { from: location, background: location } });
      return;
    }

    if (user.role !== 'attendee') {
      setPurchaseError(
        'Only attendee accounts can purchase tickets. Sign in with an attendee account to continue.',
      );
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > event.ticket_quantity) {
      setQuantityError(
        `Enter a whole number between 1 and ${event.ticket_quantity}.`,
      );
      return;
    }

    try {
      const purchase = await createPurchase.mutateAsync({
        event_id: event.id,
        quantity,
      });
      navigate('/attendee/checkout', { state: { purchase } });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to create purchase. Please try again.';
      setPurchaseError(message);
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-6 sm:px-6 sm:pt-8">
      <Button asChild variant="ghost" size="sm" className="mb-5 -ml-2 gap-1.5 px-2 text-sm">
        <Link to="/events"><ArrowLeft className="size-4" aria-hidden="true" /> All events</Link>
      </Button>
      {isLoading ? (
        <EventDetailSkeleton />
      ) : isError && error.status === 404 ? (
        <EmptyState
          icon={<Ticket className="size-6" aria-hidden="true" />}
          title="Event not found"
          description="This event may have been unpublished, removed, or the link may be incorrect."
          action={<Button asChild><Link to="/events">Browse events</Link></Button>}
        />
      ) : isError ? (
        <ErrorState title="Unable to load event details" message={error.message} onRetry={() => void refetch()} />
      ) : event ? (
        <EventDetailContent
          event={event}
          booking={
            <EventTicketPanel
              event={event}
              quantity={quantity}
              quantityError={quantityError}
              purchaseError={purchaseError}
              isAuthenticated={isAuthenticated}
              isPending={createPurchase.isPending}
              onQuantityChange={(nextValue) => updateQuantity(nextValue, event.ticket_quantity)}
              onPurchase={() => void handleStartPurchase()}
            />
          }
        />
      ) : null}
    </main>
  );
}
