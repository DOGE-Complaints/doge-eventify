<?php

namespace App\Controllers;

use App\City;
use App\Enums\ReviewStatusEnum;
use App\EventInstanceView;
use App\FilterSubscription;
use App\TicketConfig;
use Carbon\Carbon;
use App\Exceptions\ValidationHttpException;
use App\Exceptions\ItemNotFoundHttpException;
use App\Http\Controllers\Controller;
use App\EventInstance;
use App\Event;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Shanginn\Relaqs\Eloquent\Filters\NestedStringFilter;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Validator;
use Auth;

class EventController extends Controller
{
    /**
     * Display the specified event with concrete instance.
     *
     * @param  Event $event
     * @param  EventInstance $instance
     * @param  $date
     * @return \Illuminate\Http\Response
     */
    public function showEvent(Event $event, EventInstance $instance, $date)
    {
        $validator = Validator::make(compact('date'), [
            'date' => "date_format_default"
        ]);

        if (!$validator->passes()) {
            throw new ValidationHttpException($validator->errors());
        }

        if ($instance->repeatsIn($date, $date)->isEmpty()) {
            throw new ItemNotFoundHttpException('No repeats found for this conditions');
        }

        $event->instance = $instance->toArray();
        $event->date = $date;

        return response($event);
    }


    /**
     * @param Event $event
     * @return \Illuminate\Http\Response
     */
    public function showNearestEvent(Event $event)
    {
        /** @var EventInstance $instance */
        $instance = $event->nearestInstance();
        $instanceArray = $instance->toArray();
        $instanceArray['date'] = $instance->nearestRepeat() ??
            $instance->nearestPastRepeat() ?? $instance->nearestPastRepeat(12);

        $event->instance = $instanceArray;

        return response($event);
    }

    /**
     * Display the specified event with concrete instance.
     *
     * @param  Event $event
     * @param  EventInstance $instance
     * @param  $date
     * @return \Illuminate\Http\Response
     */
    public function downloadIcal(Event $event, EventInstance $instance, $date)
    {
        $format = config('app.date_format');

        $validator = Validator::make(compact('date'), [
            'date' => "date_format:$format"
        ]);

        if (!$validator->passes()) {
            throw new ValidationHttpException($validator->errors());
        }

        if ($instance->repeatsIn($date, $date)->isEmpty()) {
            throw new ItemNotFoundHttpException('No repeats found for this conditions');
        }

        \App::setLocale(\Request::get('locale'));

        $ical = $instance->toIcal($date);

        return response($ical->render(), 200, [
            'Content-Type' => 'text/calendar; charset=utf-8',
            'Content-Disposition' => 'attachment; filename="cal.ics'
        ]);
    }

    /**
     * Vote for event
     *
     * @param  Event $event
     * @param  int   $vote
     *
     * @return \Illuminate\Http\Response
     */
    public function vote(Event $event, int $vote)
    {
        $voteModel = $event->votes()->firstOrNew(['user_id' => Auth::user()->id]);
        $voteModel->vote = $vote;

        if ($vote !== 0) {
            $voteModel->save();
        } else {
            if ($voteModel->exists) {
                $voteModel->delete();
            }
        }

        return response($event);
    }

    public function getEventVotes(Event $event)
    {
        return response($event->votes);
    }

    /**
     * Publishing event
     *
     * @param  Event $event
     * @return \Illuminate\Http\Response
     */
    public function publish(Event $event)
    {
        if (!Auth::user()->canUpdate($event)) {
            throw new AccessDeniedHttpException();
        }

        return response($event->publish());
    }

    /**
     * Unpublish event
     *
     * @param  Event $event
     * @return \Illuminate\Http\Response
     */
    public function unpublish(Event $event)
    {
        if (!Auth::user()->canUpdate($event)) {
            throw new AccessDeniedHttpException();
        }

        return response($event->unpublish());
    }

    /**
     * Withdraw event review
     *
     * @param  Event $event
     * @return \Illuminate\Http\Response
     */
    public function withdrawReview(Event $event)
    {
        if (!Auth::user()->canUpdate($event)) {
            throw new AccessDeniedHttpException();
        }

        return response($event->withdrawReview());
    }

    /**
     * Send event to review
     *
     * @param  Event $event
     * @return \Illuminate\Http\Response
     */
    public function toReview(Event $event)
    {
        if (!Auth::user()->canUpdate($event)) {
            throw new AccessDeniedHttpException();
        }

        return response($event->toReview());
    }

    /**
     * Reviewing event
     *
     * @param  Event $event
     * @return \Illuminate\Http\Response
     */
    public function approveAndPublish(Event $event)
    {
        if (!Auth::user()->canUpdate($event)) {
            throw new AccessDeniedHttpException();
        }

        return response($event->approveAndPublish());
    }

    /**
     * Reviewing event
     *
     * @param  Event $event
     * @return \Illuminate\Http\Response
     */
    public function approve(Event $event)
    {
        return response($event->approve());
    }

    /**
     * Disapprove event
     *
     * @param  Event $event
     * @return \Illuminate\Http\Response
     */
    public function disapprove(Event $event)
    {
        return response($event->disapprove());
    }

    public function autoSuggestSearch(string $search)
    {
        $condition = str_replace(' ', ' <1> ', $search) . ':*';

        $options = 'StartSel=' . "\u{2776}" . ', StopSel=' . "\u{2777}" . ',
                    MaxWords=35, MinWords=15, ShortWord=3, HighlightAll=FALSE,
                    MaxFragments=0, FragmentDelimiter=" ... "';

        $query = \DB::table('events_lls')
            ->selectRaw(
                "
                    event_id,
                    jsonb_object_agg(locale, ts_headline(locale_to_ts_lang(locale), title, to_tsquery(locale_to_ts_lang(locale), ?), '$options')) AS title,
                    jsonb_object_agg(locale, ts_headline(locale_to_ts_lang(locale), description, to_tsquery(locale_to_ts_lang(locale), ?), '$options')) AS description
                ",
                [$condition, $condition]
            )
            ->join('events', 'events_lls.event_id', '=', 'events.id')
            ->join('organisers', 'organisers.id', '=', 'events.organiser_id')
            ->whereRaw('
                (title_lexemes @@ to_tsquery(locale_to_ts_lang(locale), ?) OR
                description_lexemes @@ to_tsquery(locale_to_ts_lang(locale), ?))
            ', [$condition, $condition])
            ->where('events.published', true)
            ->where('events.status', ReviewStatusEnum::APPROVED)
            ->whereNull('demo_lang')
            ->groupBy(['event_id'])
            ->orderBy('event_id', 'DESC');

        if ($filters = \Relaqser::getFilterStringFromRequest()) {
            $fields = ['organiser_id' => 'int'];

            (new NestedStringFilter($filters, $fields))->applyTo($query);
        }

        $results = $query->get()->map(function ($row) {
            $row->title = json_decode($row->title);
            $row->description = json_decode($row->description);

            return $row;
        });

        return response($results->toArray());
    }

    public function subscribeToFilters()
    {
        FilterSubscription::create([
            'filters' => \Relaqser::getFilterStringFromRequest()
        ]);
    }

    public function clone(Event $event)
    {
        return response($event->clone());
    }

    public function availableLanguages()
    {
        $langs = \DB::table('events')
            ->distinct()
            ->selectRaw('JSONB_ARRAY_ELEMENTS_TEXT(languages) AS lang')
            ->where('published', true)
            ->where('status', ReviewStatusEnum::APPROVED)
            ->get()
            ->pluck('lang')
            ->toArray();

        return response([
            'langs' => $langs
        ]);
    }

    public function eventsPoints(Request $request)
    {
        // We need all of the Instances info with no limit
        $request->attributes->set('fields', 'lat,lng,locationId,eventId');
        $request->attributes->set('limit', 0);

        $points = collect((new CrudController)->index(new EventInstanceView)->getOriginalContent())->unique();

        return response($points);
    }

    public function ticketConfigs(Request $request, Event $event)
    {
        $filter = $request->get('filter', null);
        $fields = $request->get('fields', null);

        $request->attributes->set('filter', ($filter ? $filter . ',' : '') . 'eventId:=:' . $event->id);

        if (!$fields) {
            $request->attributes->set(
                'fields',
                'id,location,locationId,date,startsAt,duration,capacity,freeSpots,forms'
            );
        }

        $ticketConfigs = (new CrudController)->index(new TicketConfig);

        return response($ticketConfigs);
    }
}