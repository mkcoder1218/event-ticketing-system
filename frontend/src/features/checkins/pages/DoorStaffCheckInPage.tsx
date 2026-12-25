import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { QrCode, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card, CardContent, CardHeader } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Toast } from '../../../components/ui/Toast';
import { checkInTicketRequest } from '../api/checkinsApi';
import { AdmissionResultBanner } from '../components/AdmissionResultBanner';
import { QrScannerPanel } from '../components/QrScannerPanel';
import {
  manualCheckInSchema,
  type ManualCheckInFormValues,
} from '../schemas/checkinSchemas';
import type { AdmissionResult } from '../types';

export function DoorStaffCheckInPage() {
  const [latestResult, setLatestResult] = useState<AdmissionResult | null>(
    null,
  );
  const [resetSignal, setResetSignal] = useState(0);

  const checkInMutation = useMutation({
    mutationFn: (ticketCode: string) =>
      checkInTicketRequest(ticketCode.trim()),
    onSuccess: (result) => {
      setLatestResult(result);
    },
  });

  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm<ManualCheckInFormValues>({
    resolver: zodResolver(manualCheckInSchema),
    defaultValues: {
      ticket_code: '',
    },
  });

  function submitTicketCode(ticketCode: string) {
    if (checkInMutation.isPending) {
      return;
    }
    checkInMutation.mutate(ticketCode);
  }

  function handleResetForNext() {
    setLatestResult(null);
    resetForm({ ticket_code: '' });
    setResetSignal((prev) => prev + 1);
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title="Gate Check-In Console"
        description="Scan attendee QR passes or enter a ticket UUID manually for single-use admission."
        actions={
          <Badge variant="brand">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Single-Use Enforcement</span>
          </Badge>
        }
      />

      {latestResult ? (
        <AdmissionResultBanner
          result={latestResult}
          isRetrying={checkInMutation.isPending}
          onReset={handleResetForNext}
          onRetry={submitTicketCode}
        />
      ) : null}

      <QrScannerPanel
        isVerifying={checkInMutation.isPending}
        onDetectedTicketCode={submitTicketCode}
        resetSignal={resetSignal}
      />

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <QrCode className="w-4 h-4 text-brand" aria-hidden="true" />
            <h2 className="text-base font-semibold text-ink">
              Manual Ticket Code Entry
            </h2>
          </div>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((values) =>
              submitTicketCode(values.ticket_code),
            )}
            noValidate
            className="flex flex-col sm:flex-row sm:items-start gap-3"
          >
            <div className="flex-1">
              <Input
                aria-label="Ticket UUID"
                placeholder="Paste or type ticket UUID..."
                disabled={checkInMutation.isPending}
                error={errors.ticket_code?.message}
                className="font-mono"
                {...register('ticket_code')}
              />
            </div>

            <Button
              type="submit"
              size="lg"
              isLoading={checkInMutation.isPending}
              className="sm:w-44 shrink-0"
            >
              Validate Ticket
            </Button>
          </form>
        </CardContent>
      </Card>

      <Toast
        variant="info"
        message="Check-in history is not displayed because the backend exposes POST /api/checkins/ only (no check-in history endpoint)."
      />
    </div>
  );
}
