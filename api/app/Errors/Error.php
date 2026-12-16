<?php

namespace App\Errors;

class Error
{
    const NotFound = 'NOT_FOUND';
    const UserNotFound = 'USER_NOT_FOUND';
    const ProviderNotFound = 'OAUTH_PROVIDER_NOT_FOUND';
    const ItemNotFound = 'ITEM_NOT_FOUND';

    const ValidationFailed = 'VALIDATION_FAILED';
    const SqlError = 'DATABASE_ERROR';
    const EmailConfirmationFailed = 'EMAIL_CONFIRMATION_FAILED';
    const PasswordResetFailed = 'PASSWORD_RESET_FAILED';

    const LoginFailed = 'LOGIN_FAILED';

    const TokenInvalid = 'TOKEN_INVALID';
    const TokenExpired = 'TOKEN_EXPIRED';

    const UserNotInOrganiser = 'USER_NOT_IN_ORGANISER';

    const TooManyRequests = 'TOO_MANY_REQUESTS';

    const BadPaymentRequest = 'BAD_PAYMENT_REQUEST';
}