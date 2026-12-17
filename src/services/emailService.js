import emailjs from '@emailjs/browser';

const SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

/**
 * Base send – maps to the single generic EmailJS template.
 * Template variables: {{to_email}}, {{to_name}}, {{subject}}, {{message}}
 */
export async function sendEmail({ toEmail, toName, subject, message }) {
    await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        { to_email: toEmail, to_name: toName, subject, message },
        PUBLIC_KEY
    );
    return true;
}

// ── Wrappers – never throw; a failed email must not break the main action ──

export async function sendWelcomeEmail(profile) {
    try {
        await sendEmail({
            toEmail: profile.email,
            toName:  profile.fullName,
            subject: 'Welcome to EventHive! 🎉',
            message:
                `Your EventHive account is ready. ` +
                `Browse upcoming events, RSVP with one click, and never miss what's happening on campus.`,
        });
        return true;
    } catch (err) {
        console.error('[emailService] sendWelcomeEmail failed:', err);
        return false;
    }
}

export async function sendRsvpConfirmationEmail(event, profile) {
    try {
        const date = event.startsAt?.toDate
            ? event.startsAt.toDate().toLocaleString()
            : String(event.startsAt);

        await sendEmail({
            toEmail: profile.email,
            toName:  profile.fullName,
            subject: `You're going to "${event.title}"!`,
            message:
                `Your spot at "${event.title}" is confirmed.\n` +
                `📅 ${date}\n` +
                `📍 ${event.location}`,
        });
        return true;
    } catch (err) {
        console.error('[emailService] sendRsvpConfirmationEmail failed:', err);
        return false;
    }
}

// Called by M2 (UC6) after cancelEvent – rsvps is an array of rsvp docs
export async function sendEventCancelledEmail(event, rsvps) {
    try {
        const date = event.startsAt?.toDate
            ? event.startsAt.toDate().toLocaleString()
            : String(event.startsAt);

        // One email per attendee – free plan allows ~200/month so keep test sends minimal
        for (const rsvp of rsvps) {
            await sendEmail({
                toEmail: rsvp.userEmail,
                toName:  rsvp.userName,
                subject: `Event cancelled: "${event.title}"`,
                message:
                    `Unfortunately "${event.title}" (scheduled for ${date}) ` +
                    `has been cancelled by the organizer.\n\n` +
                    `We're sorry for the inconvenience.`,
            });
        }
        return true;
    } catch (err) {
        console.error('[emailService] sendEventCancelledEmail failed:', err);
        return false;
    }
}

// Called by M4 Admin (UC12) after deleteEvent
export async function sendEventRemovedEmail(event) {
    try {
        const date = event.startsAt?.toDate
            ? event.startsAt.toDate().toLocaleString()
            : String(event.startsAt);

        await sendEmail({
            toEmail: event.organizerEmail,
            toName:  event.organizerName,
            subject: `Your event "${event.title}" was removed`,
            message:
                `Your event "${event.title}" (scheduled for ${date}) ` +
                `has been removed by an EventHive administrator.\n\n` +
                `If you believe this was a mistake, please contact us.`,
        });
        return true;
    } catch (err) {
        console.error('[emailService] sendEventRemovedEmail failed:', err);
        return false;
    }
}

// Called by M4 Admin moderation when an event is rejected as inappropriate
export async function sendEventRejectedEmail(event, reason = '') {
    try {
        await sendEmail({
            toEmail: event.organizerEmail,
            toName:  event.organizerName,
            subject: `Your event "${event.title}" was not approved`,
            message:
                `Your event "${event.title}" was reviewed by an EventHive ` +
                `administrator and could not be approved.\n` +
                (reason ? `\nReason: ${reason}\n` : '') +
                `\nPlease review our content guidelines and edit the event before resubmitting.`,
        });
        return true;
    } catch (err) {
        console.error('[emailService] sendEventRejectedEmail failed:', err);
        return false;
    }
}
