<?php

namespace App\Eloquent\Observers;

use App\Enums\ReviewStatusEnum;
use App\Event;

use App\Mail\EventApproved;
use App\Mail\EventReview;
use App\Mail\NewEvent;
use App\Notifications\FollowerEventApproved;
use Mail;
use Notification;
use Request;
use Yalt;
use App;

class EventObserver
{
    /**
     * Listen to the Event creating event.
     *
     * @param  Event  $event
     * @return void
     */
    public function created(Event $event)
    {
        Mail::to(config('app.email'))->send(new NewEvent($event));
    }

    public function saving(Event $event)
    {
        $event->age_from && $event->age_from = str_replace(',', '.', $event->age_from);
        $event->age_to && $event->age_to = str_replace(',', '.', $event->age_to);

        $event->slug = $event->generateSlug();
        
        if ($event->exists) {
            if ($event->isDirty('status')) {
                // Get event creator locale for proper mail language
                $mailLocale = $event->creator->getLocale() ?? Yalt::getLocaleFromRequest() ?? Yalt::getFallbackLocale();

                // Backup current locale to restore it after sending user mail
                $backupLocale = App::getLocale();

                App::setLocale($mailLocale);

                // Set mail based on event status
                switch ($event->status) {
                    case ReviewStatusEnum::APPROVED:
                        Mail::to($event->creator->email)->send(new EventApproved($event));
                        $mailForAdmins = new EventApproved($event);
                        break;
                    case ReviewStatusEnum::IN_REVIEW:
                        $mailForAdmins = new EventReview($event);
                        break;
                    case ReviewStatusEnum::NULL:
                        $mailForAdmins = new EventReview($event, true);
                        break;
                    default:
                        $mailForAdmins = false;
                }

                // Restore old locale
                App::setLocale($backupLocale);

                // Send mail to admins if any
                $mailForAdmins && Mail::to(config('app.email'))->send($mailForAdmins->from($event->creator->email));
            }

            if ($event->isDirty('published') && $event->published === true) {
                if (!is_null(Request::get('notify'))) {
                    Notification::send($event->organiser->followers, new FollowerEventApproved($event));
                }
            }

            if ($event->isDirty(['title', 'description', 'cover_media_id', 'media', 'tags'])) {
                $event->status = ReviewStatusEnum::NULL;
            }
        }
    }
}
