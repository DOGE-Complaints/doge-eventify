<?php

namespace App\Eloquent\Observers;

use App\Enums\ReviewStatusEnum;
use App\Mail\NewOrganiser;
use App\Mail\OrganiserApproved;
use App\Mail\TableData;
use App\Organiser;
use Yalt;
use Auth;

class OrganiserObserver
{
    /**
     * Listen to the Organiser created event.
     *
     * @param  Organiser  $organiser
     * @return void
     */
    public function created(Organiser $organiser)
    {
        ($user = Auth::user())->organisers()->attach($organiser->id);

        //TODO: add some logic to chosen
        $chosen = $user->organisers->isEmpty();

        if ($chosen) {
            $user->chooseOrganiser($organiser);
        }

        if (!isset($organiser->alias)) {
            $organiser->generateAlias();
        }

        $title = (array) $organiser->title;

        \Mail::to(config('app.email'))->send(new TableData('New organiser', [
            'id' => $organiser->id,
            'edit' => secure_url('edit-organiser/' . $organiser->id),
            'user_email' => $user->email,
            'title' => array_pop($title)
        ]));

        \Mail::to($user->email)->send(new NewOrganiser($organiser));
    }

    public function saving(Organiser $organiser)
    {
        if ($organiser->exists) {
            if ($organiser->isDirty('status')) {
                $organiserData = [
                    'Edit organiser link:' => \Request::root() . '/edit-organiser/' . $organiser->id,
                    'Organiser ID:' => $organiser->id,
                    'Owner email:' => $organiser->creator->email,
                    'Owner ID:' => $organiser->creator->id

                ];

                // Set mail based on event status
                switch ($organiser->status) {
                    case ReviewStatusEnum::APPROVED:
                        $mailForAdmins = new TableData('Organiser approved', $organiserData);

                        \Mail::to($organiser->creator->email)->send(new OrganiserApproved($organiser));
                        break;
                    case ReviewStatusEnum::IN_REVIEW:
                        $mailForAdmins = new TableData('Organiser review', $organiserData);
                        break;
                    case ReviewStatusEnum::NULL:
                        $mailForAdmins = new TableData('Organiser withdraw review', $organiserData);
                        break;
                    default:
                        $mailForAdmins = false;
                }

                // Send mail to admins if any
                $mailForAdmins &&
                    \Mail::to(config('app.email'))->send($mailForAdmins->from($organiser->creator->email));
            }
        }
    }
}