<?php

namespace App\Controllers;

use Auth;
use Response;
use App\Vote;
use App\Dispatcher;
use Illuminate\Http\Request;
use App\Mail\EventCreationRequest;
use App\Requests\RequestEventCreationRequest;

use App\User;
use App\Http\Controllers\Controller;

use Illuminate\Support\Facades\Password;

use App\Services\EmailConfirmationService;

use App\Exceptions\UserExistsHttpException;
use App\Exceptions\UserNotFoundHttpException;
use App\Exceptions\FieldsRequiredHttpException;
use App\Exceptions\InvalidPasswordHttpException;
use App\Exceptions\ConfirmationFailedHttpException;
use App\Exceptions\PasswordResetFailedHttpException;
use Symfony\Component\HttpKernel\Exception\HttpException;

use App\Requests\SignUpRequest;
use App\Requests\ConfirmEmailRequest;
use App\Requests\ResetPasswordRequest;
use App\Requests\ForgotPasswordRequest;
use App\Requests\ChangePasswordRequest;

class UserController extends Controller
{
    /**
     * @var EmailConfirmationService
     */
    protected $emailConfirmService;

    /**
     * @var User|null
     */
    protected $user;

    public function __construct(EmailConfirmationService $emailConfirmService)
    {
        $this->emailConfirmService = $emailConfirmService;
        $this->user = Auth::user();
    }

    public function signUp(SignUpRequest $request)
    {
        $email = $request->get('email');
        $data = $request->get('data');

        if (User::whereEmail($email)->exists()) {
            throw new UserExistsHttpException;
        }

        $this->emailConfirmService->sendConfirmationMail($email, $data);

        return Response::created();
    }

    public function confirmEmail(ConfirmEmailRequest $request)
    {
        $email = $request->get('email');
        $confirmationCode = $request->get('confirmationCode');
        $password = $request->get('password');
        $signUpGeo = $request->get('signUpGeo');

        $result = $this->emailConfirmService->confirmEmail($email, $confirmationCode, $password, $signUpGeo);

        if ($result !== EmailConfirmationService::CONFIRM_SUCCESS) {
            switch ($result) {
                case EmailConfirmationService::PASSWORD_REQUIRED:
                    throw new FieldsRequiredHttpException('password');
                    break;
                case EmailConfirmationService::USER_EXISTS:
                    throw new UserExistsHttpException;
                    break;
                case EmailConfirmationService::CONFIRM_FAILED:
                    throw new ConfirmationFailedHttpException;
                    break;
                default:
                    throw new HttpException(500);
            }
        }

        return Response::jwtoken();
    }

    public function changePassword(ChangePasswordRequest $request)
    {
        if (!Auth::validate(['email' => $this->user->email, 'password' => $request->oldPassword])) {
            Response::errorUnauthorized();
            return;
        }

        $this->user->password = $request->password;
        $this->user->save();

        return Response::make($this->user);
    }

    public function forgotPassword(ForgotPasswordRequest $request)
    {
        $response = $this->getPasswordBroker()->sendResetLink($request->only('email'));

        if ($response !== Password::RESET_LINK_SENT) {
            switch ($response) {
                case Password::INVALID_USER:
                    throw new UserNotFoundHttpException;
                    break;
                default:
                    throw new HttpException(500);
            }
        }

        return Response::created();
    }

    public function resetPassword(ResetPasswordRequest $request)
    {
        $credentials = $request->toArray();
        $credentials['password_confirmation'] = $credentials['password'];

        $response = $this->getPasswordBroker()->reset(
            $credentials,
            function (User $user, $password) {
                $user->password = $password;
                $user->save();

                Auth::login($user);
            }
        );

        if ($response !== Password::PASSWORD_RESET) {
            switch ($response) {
                case Password::INVALID_USER:
                case Password::INVALID_TOKEN:
                    throw new PasswordResetFailedHttpException;
                    break;
                case Password::INVALID_PASSWORD:
                    throw new InvalidPasswordHttpException;
                    break;
                default:
                    throw new HttpException(500);
            }
        }

        return Response::jwtoken();
    }

    /**
     * Internal pass to one of API CRUD
     * methods based on the request
     * HTTP method
     *
     * @param Request $request
     *
     * @return \Illuminate\Http\Response
     */
    public function me(Request $request)
    {
        $request = Request::create(
            '/api/users/' . $this->user->id,
            $request->method(),
            [],
            [],
            [],
            [],
            $request->toArray()
        );

        return \Route::dispatch($request);
    }

    /**
     * Refresh user token and send it
     *
     * @return \Illuminate\Http\Response
     */
    public function refreshToken()
    {
        return Response::created();
    }

    /**
     * Votes made by user
     *
     * @return \App\Http\Response
     */
    public function votes()
    {
        return Response::make(
            $this->user->votes->load('voteable')
                ->map(function (Vote $vote) {
                    $vote->{str_singular($vote->voteable_type)} = $vote->voteable;

                    unset($vote->voteable_id, $vote->voteable_type, $vote->user_id);

                    return $vote;
                })
        );
    }

    /**
     * User organisers list
     *
     * @return \App\Http\Response
     */
    public function organisers()
    {
        return Response::make(
            $this->user->organisers
                ->load(array_merge(
                    \Relaqser::getWithFromRequest() ?? [],
                    ['events.creator']
                ))
        );
    }

    /**
     * User organisers existence check
     *
     * @return \App\Http\Response
     */
    public function hasOrganisers()
    {
        return Response::make(
            ['hasOrganisers' => $this->user->organisers()->exists()]
        );
    }

    /**
     * Get the broker to be used during password reset.
     *
     * @return \Illuminate\Auth\Passwords\PasswordBroker
     */
    private function getPasswordBroker()
    {
        return Password::broker();
    }

    public function emailExists($email)
    {
        return Response::make([
            'exists' => User::whereEmail($email)->exists()
        ]);
    }

    public function requestEventCreationMail(RequestEventCreationRequest $request)
    {
        $eventId = $request->get('eventId');
        $organiserId = $request->get('organiserId');

        \Mail::to(config('app.email'))->send(new EventCreationRequest($this->user, $eventId, $organiserId));

        return Response::created();
    }
}
