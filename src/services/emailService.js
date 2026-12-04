export async function sendEmail({ toEmail, toName, subject, message }) {
    console.log('[email stub]', { toEmail, toName, subject, message });
    return true;
}

export async function sendWelcomeEmail(profile) {
    console.log('[email stub] welcome email to', profile?.email);
    return true;
}

export async function sendRsvpConfirmationEmail(event, profile) {
    console.log('[email stub] RSVP confirmation to', profile?.email, 'for', event?.title);
    return true;
}

export async function sendEventCancelledEmail(event, rsvps) {
    console.log('[email stub] cancellation of', event?.title, 'to', rsvps?.length, 'attendees');
    return true;
}

export async function sendEventRemovedEmail(event) {
    console.log('[email stub] event removed', event?.title);
    return true;
}