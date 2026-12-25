/** Shown once, when a poll has just become an invitation: what happened and what's next. */
import React from 'react';
import { Link } from 'react-router-dom';
import { toast, Toaster } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const ConfirmedDialog: React.FC<{ open: boolean; externalId: string; onClose: () => void }> = ({
  open,
  externalId,
  onClose,
}) => {
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/invitation/${externalId}`);
      toast.success('Invitation link copied');
    } catch {
      toast.error('Could not copy the link');
    }
  };

  return (
    <>
      <Toaster />
      <Dialog open={open} onOpenChange={next => !next && onClose()}>
        <DialogContent className="p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Your invitation is ready</DialogTitle>
            <DialogDescription>
              The poll link now opens the invitation and takes RSVPs. Voters who left an email are
              being told the details; share the link with everyone else.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Button onClick={copyLink}>Copy invitation link</Button>
            <Button asChild variant="outline">
              <Link to={`/invitation/${externalId}/edit`}>Add cover, dress code or RSVP date</Link>
            </Button>
            <Button variant="ghost" onClick={onClose}>
              Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ConfirmedDialog;
