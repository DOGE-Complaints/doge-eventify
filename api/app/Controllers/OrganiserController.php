<?php

namespace App\Controllers;

use App;
use App\Requests\CheckAliasRequest;
use App\Requests\OrganiserFollowersEmailRequest;
use App\Enums\ReviewStatusEnum;
use App\Event;
use App\EventInstanceView;
use App\EventView;
use App\Notifications\FollowerMail;
use App\OrganiserEntitiesView;
use App\Tag;
use App\User;
use App\Affiche;
use App\Organiser;
use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Pagination\LengthAwarePaginator;
use Kalnoy\Nestedset\Collection;
use Auth;
use Notification;
use Relaqser;
use Shanginn\Postgresql\Eloquent\Builder;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

class OrganiserController extends Controller
{
    /**
     * Vote for event
     *
     * @param  Organiser $organiser
     * @param  int   $vote
     *
     * @return \Illuminate\Http\Response
     */
    public function vote(Organiser $organiser, int $vote)
    {
        $voteModel = $organiser->votes()->firstOrNew(['user_id' => \Auth::user()->id]);
        $voteModel->vote = $vote;

        if ($vote !== 0) {
            $voteModel->save();
        } else {
            if ($voteModel->exists) {
                $voteModel->delete();
            }
        }

        return response($organiser);
    }

    public function getOrganiserVotes(Organiser $organiser)
    {
        return response($organiser->votes);
    }

    public function checkAlias(CheckAliasRequest $request)
    {
        return response([
            "available" => !Organiser::whereAlias($request->get('alias'))->exists()
        ]);
    }

    public function show(Organiser $organiser)
    {
        return response($organiser->load([
            'users',
            'followers',
            'locations',
            'contacts',
            'holidayBreaks',
            'paymentOptions',
            'priceCategories',
            'urls',
            'videoUrls',
            'tags',
            'images',
            'calendar',
            'affiches'
        ]));
    }

    public function events(Organiser $organiser)
    {
        EventView::addGlobalScope(function (Builder $builder) use ($organiser) {
            $builder->where('organiser_id', '=', $organiser->id);
        });

        return (new CrudController)->index(new EventView);
    }

    public function follow(Organiser $organiser)
    {
        $organiser->followers()->syncWithoutDetaching([Auth::user()->id]);

        return response($organiser->load('followers'));
    }

    public function getFollow(Organiser $organiser)
    {
        return response(['follow' => $organiser->follow]);
    }

    public function unfollow(Organiser $organiser)
    {
        $organiser->followers()->detach(Auth::user()->id);

        return response($organiser->load('followers'));
    }

    public function entities(Organiser $organiser)
    {
        $entities = Relaqser::camelizeArray(OrganiserEntitiesView::find($organiser->id)->toArray());

        /** @var Collection $tags  */
        $tags = Tag::findMany(array_keys($entities['tags'] ?? []));
        $parents = Tag::findMany($tags->map(function (Tag $tag) {
            return $tag->getParentId();
        })->filter()->values()->toArray());

        $tagsTree = $tags->merge($parents)->sortBy('title')->toTree()->toArray();

        return response()->json($entities + ['tagsTree' => $tagsTree]);
    }

    /**
     * Retrieves published and approved Organiser by alias
     *
     * @param $alias
     * @return \Illuminate\Http\Response
     */
    public function byAlias($alias)
    {
        return $this->show(Organiser::whereAlias($alias)->approved()->published()->firstOrFail());
    }

    /**
     * Attaches User to Organiser
     *
     * @param Organiser $organiser
     * @param User $user
     * @return \Illuminate\Http\Response
     * @internal param $alias
     */
    public function attachUser(Organiser $organiser, User $user)
    {
        if (!$organiser->users()->whereUserId($user->id)->exists()) {
            $organiser->users()->attach($user->id);
        }

        return $this->show($organiser);
    }

    /**
     * Detaches User from Organiser
     *
     * @param Organiser $organiser
     * @param User $user
     * @return \Illuminate\Http\Response
     * @internal param $alias
     */
    public function detachUser(Organiser $organiser, User $user)
    {
        if ($organiser->users()->whereUserId($user->id)->exists()) {
            $organiser->users()->detach($user->id);
        }

        return $this->show($organiser);
    }

    /**
     * Attaches User to Organiser
     *
     * @param Organiser $organiser
     * @param User $user
     * @return \Illuminate\Http\Response
     * @internal param $alias
     */
    public function attachAffiche(Organiser $organiser, Affiche $affiche)
    {
        if (!$organiser->affiches()->whereAfficheId($affiche->id)->exists()) {
            $organiser->affiches()->attach($affiche->id);
        }

        return $this->show($organiser);
    }

    /**
     * Detaches Affiche from Organiser
     *
     * @param Organiser $organiser
     * @param Affiche $affiche
     * @return \Illuminate\Http\Response
     * @internal param $alias
     */
    public function detachAffiche(Organiser $organiser, Affiche $affiche)
    {
        if ($organiser->affiches()->whereAfficheId($affiche->id)->exists()) {
            $organiser->affiches()->detach($affiche->id);
        }

        return $this->show($organiser);
    }

    /**
     * Publishing event
     *
     * @param  Organiser $organiser
     * @return \Illuminate\Http\Response
     */
    public function publish(Organiser $organiser)
    {
        if (!\Auth::user()->canUpdate($organiser)) {
            throw new AccessDeniedHttpException();
        }

        return $this->show($organiser->publish());
    }

    /**
     * Unpublish event
     *
     * @param  Organiser $organiser
     * @return \Illuminate\Http\Response
     */
    public function unpublish(Organiser $organiser)
    {
        if (!\Auth::user()->canUpdate($organiser)) {
            throw new AccessDeniedHttpException();
        }

        return $this->show($organiser->unpublish());
    }

    /**
     * Withdraw event review
     *
     * @param  Organiser $organiser
     * @return \Illuminate\Http\Response
     */
    public function withdrawReview(Organiser $organiser)
    {
        if (!Auth::user()->canUpdate($organiser)) {
            throw new AccessDeniedHttpException();
        }

        return $this->show($organiser->withdrawReview());
    }

    /**
     * Send event to review
     *
     * @param  Organiser $organiser
     * @return \Illuminate\Http\Response
     */
    public function toReview(Organiser $organiser)
    {
        if (!Auth::user()->canUpdate($organiser)) {
            throw new AccessDeniedHttpException();
        }

        return $this->show($organiser->toReview());
    }

    /**
     * Reviewing event
     *
     * @param  Organiser $organiser
     * @return \Illuminate\Http\Response
     */
    public function approveAndPublish(Organiser $organiser)
    {
        if (!Auth::user()->canUpdate($organiser)) {
            throw new AccessDeniedHttpException();
        }

        return $this->show($organiser->approveAndPublish());
    }

    /**
     * Reviewing event
     *
     * @param  Organiser $organiser
     * @return \Illuminate\Http\Response
     */
    public function approve(Organiser $organiser)
    {
        return $this->show($organiser->approve());
    }

    /**
     * Disapprove event
     *
     * @param  Organiser $organiser
     * @return \Illuminate\Http\Response
     */
    public function disapprove(Organiser $organiser)
    {
        return $this->show($organiser->disapprove());
    }

    public function getDemoOrganisers($lang = null)
    {
        $organisers = ($lang ?
            Organiser::whereDemoLang($lang):
            Organiser::whereNotNull('demo_lang')
        )->with('images')->get();

        if ($organisers->count()) {
            $entities = OrganiserEntitiesView::whereIn('organiser_id', $organisers->pluck('id'))
                ->get()
                ->keyBy('organiser_id');

            $organisers->map(function ($organiser) use ($entities) {
                if ($entity = $entities->get($organiser->id)) {
                    $organiser->tags = $entity->tags;
                    $organiser->languages = $entity->languages;
                    $organiser->format = $entity->format;
                }

                return $organiser;
            });
        }

        return response($organisers);
    }

    public function getLastOrganisers()
    {
        $query = Organiser::whereNull('demo_lang')
            ->wherePublished(true)
            ->whereStatus(ReviewStatusEnum::APPROVED)
            ->with(['tags', 'images'])
            ->orderByDesc('created_at');

        /** @var LengthAwarePaginator $data */
        $organisers = Relaqser::paginate($query);

        if ($organisers->count()) {
            $entities = OrganiserEntitiesView::whereIn('organiser_id', $organisers->pluck('id'))
                ->get()
                ->keyBy('organiser_id');

            $organisers->map(function ($organiser) use ($entities) {
                if ($entity = $entities->get($organiser->id)) {
                    $organiser->languages = $entity->languages;
                    $organiser->format = $entity->format;
                }

                return $organiser;
            });
        }

        return response($organisers);
    }

    public function getPublicInfo()
    {
        $model = new Organiser;

        Relaqser::filtrate($model, \Schema::getColumnWithTypesListing($model->getTable()));

        $query = Organiser::wherePublished(true)
            ->whereStatus(ReviewStatusEnum::APPROVED)
            ->select(['id', 'alias', 'cover_media_id'])
            ->with(['tags', 'images']);

        /** @var LengthAwarePaginator $data */
        $organisers = Relaqser::paginate($query);

        // How to $appends in query?
        $organisers->map(function (Organiser $organiser) {
            $organiser->formats = $organiser->formats;

            return $organiser;
        });

        return response($organisers);
    }

    public function setDemoLang(Organiser $organiser, $lang = null)
    {
        $organiser->demo_lang = $lang;
        $organiser->save();

        return $this->show($organiser);
    }

    public function getLocations(Organiser $organiser)
    {
        return response($organiser->locations);
    }

    public function eventsCount(Organiser $organiser)
    {
        return response([
            'totalEvents' => $organiser->events()->count(),
            'publicEvents' => $organiser->events()
                ->wherePublished(true)
                ->whereStatus(ReviewStatusEnum::APPROVED)
                ->count()
        ]);
    }

    public function sendEmailToFollowers(OrganiserFollowersEmailRequest $request, Organiser $organiser)
    {
        $text = $request->get('text');

        $events = $request->get('events') ? Event::published()->approved()
            ->findMany($request->get('events'))
            ->map(function (Event $event) {
                $nearestInstance = $event->nearestInstance();

                $event->instance = EventInstanceView::find($nearestInstance->id);
                $event->location = $event->locations->filter(function ($location) use ($event) {
                    return $location->id === $event->instance->location_id;
                })->first();

                $event->link = \Request::root() . sprintf(
                    '/details/%d/%d/%s',
                    $event->id,
                    $nearestInstance->id,
                    $nearestInstance->nearestRepeat() ??
                    $nearestInstance->nearestPastRepeat() ?? $nearestInstance->nearestPastRepeat(12)
                );

                return $event;
            }) : null;

        $locale = App::getLocale();
        $mail = new FollowerMail($organiser, $events, $text);

        $organiser->followers
            ->merge($organiser->users)
            ->each(function (User $user) use ($mail) {
                $lang = strtolower($user->interface_language);

                switch ($lang) {
                    case 'ru':
                        $systemLocale = 'ru_RU.UTF8';
                        break;

                    case 'fr':
                        $systemLocale = 'fr_FR.UTF8';
                        break;
                    default:
                        $systemLocale = 'en_GB.UTF8';
                }

                App::setLocale($lang);
                Carbon::setLocale($lang);
                setlocale(LC_TIME, $systemLocale);

                Notification::send($user, $mail);
            });

        Carbon::setLocale($locale);
        App::setLocale($locale);
    }
}
