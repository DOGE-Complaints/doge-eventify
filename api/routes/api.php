<?php

// Users

Route::group(['prefix' => 'users'], function () {
    Route::post('signup', 'UserController@signUp');
    Route::post('confirmation', 'UserController@confirmEmail');
    Route::post('resetPassword', 'UserController@resetPassword');

    Route::post('forgotPassword', 'UserController@forgotPassword');

    Route::any('me', 'UserController@me')->middleware('jwt.auth');
    Route::get('me/refresh', 'UserController@refreshToken')->middleware('jwt.refresh');

    Route::get('exists/{email}', 'UserController@emailExists');

    Route::group(['prefix' => 'me', 'middleware' => 'jwt.auth'], function () {
        Route::patch('changePassword', 'UserController@changePassword');
        Route::get('organisers', 'UserController@organisers');
        Route::get('hasOrganisers', 'UserController@hasOrganisers');
        Route::get('votes', 'UserController@votes');
        Route::post('requestEventCreation', 'UserController@requestEventCreationMail');
    });
});

Cruder::endpoint('users', ['except' => 'index']);
Cruder::endpoint('users', [
    'only' => ['index'],
    'middleware' => ['user.hasRole:admin'],
]);

// END Users

// Auth

Route::group(['prefix' => 'auth', 'middleware' => 'user.activated'], function () {
    Route::post('local', 'AuthController@login');

    Route::post('social', 'AuthController@oauthLogin');
    Route::get('{provider}/callback', 'AuthController@oauthCallback');
    Route::get('{provider}/link', 'AuthController@oauthLink');
});

// END Auth

// Organiser

Route::get('organisers/byAlias/{alias}', 'OrganiserController@byAlias');
Route::post('organisers/checkAlias', 'OrganiserController@checkAlias');

Route::put(
    'organisers/{organiser}/media/{media}/manipulate',
    'OrganiserMediaController@manipulate'
)->middleware('bindings');

Route::get('organisers/demo/{lang?}', 'OrganiserController@getDemoOrganisers');
Route::get('organisers/last', 'OrganiserController@getLastOrganisers');
Route::get('organisers/public', 'OrganiserController@getPublicInfo');

Route::group(['prefix' => 'organisers/{organiser}'], function () {
    Route::get('/events', 'OrganiserController@events');
    Route::get('/entities', 'OrganiserController@entities');
    Route::get('/locations', 'OrganiserController@getLocations');
    Route::get('/forms/{form}', 'FormController@show');

    Route::group(['middleware' => 'jwt.auth'], function () {
        Route::patch('/publish', 'OrganiserController@publish');
        Route::patch('/unpublish', 'OrganiserController@unpublish');

        Route::patch('/toReview', 'OrganiserController@toReview');
        Route::patch('/withdrawReview', 'OrganiserController@withdrawReview');

        Route::put('/vote/{vote}', 'OrganiserController@vote')
            ->where(['vote' => '^[0-5]$']);

        Route::put('/follow', 'OrganiserController@follow');
        Route::put('/unfollow', 'OrganiserController@unfollow');
        Route::get('/follow', 'OrganiserController@getFollow');

        Route::group(['middleware' => 'organiser.hasUser'], function () {
            Route::get('/events/count', 'OrganiserController@eventsCount');
            Route::post('/mail', 'OrganiserController@sendEmailToFollowers');

            Route::group(['prefix' => '/calendar'], function () {
                Route::get('/', 'OrganiserCalendarController@get');
                Route::post('/', 'OrganiserCalendarController@store');
                Route::patch('/disable', 'OrganiserCalendarController@disable');
                Route::patch('/enable', 'OrganiserCalendarController@enable');
            });

            Route::put('/attachAffiche/{affiche}', 'OrganiserController@attachAffiche'); // TODO: affiche.hasUser
            Route::put('/detachAffiche/{affiche}', 'OrganiserController@detachAffiche');
        });
    });
});

Cruder::endpoint('organisers', ['except' => ['index', 'store']]);
Cruder::endpoint('organisers', ['only' => 'store', 'middleware' => 'jwt.auth']);

// END Organiser

// Tags

Route::get('tags/asTree', 'TagController@asTree');
Route::get('tags/allAsTree', 'TagController@allAsTree')
    ->middleware('jwt.auth');

Route::get('formats/asTree', 'FormatController@asTree');
Route::get('formats/allAsTree', 'FormatController@allAsTree')
    ->middleware('jwt.auth');

// END tags

// Events

Route::get('events/suggest/{search}', 'EventController@autoSuggestSearch');
Route::get('events/availableLanguages', 'EventController@availableLanguages');
Route::get('events/points', 'EventController@eventsPoints');
Route::get('events/{event}/ticketConfigs', 'EventController@ticketConfigs');

Route::get('events/{event}/{instance}/{date}', 'EventController@showEvent');

Route::get('events/{event}/{instance}/{date}/ical', 'EventController@downloadIcal');
Route::get('events/{event}/nearest', 'EventController@showNearestEvent');
Route::get('events/byCity/{city}', 'EventController@showEventsByCity');

Route::group(['middleware' => 'jwt.auth', 'prefix' => 'events/{event}'], function () {
    Route::patch('/publish', 'EventController@publish');
    Route::patch('/unpublish', 'EventController@unpublish');

    Route::patch('/toReview', 'EventController@toReview');
    Route::patch('/withdrawReview', 'EventController@withdrawReview');

    Route::post('/clone', 'EventController@clone')
        ->middleware('organiser.hasUser');

    Route::put('/vote/{vote}', 'EventController@vote')
        ->where(['vote' => '^[0-5]$']);
});

// END Events

// Affiches

Route::get('affiches/byAlias/{alias}', 'AfficheController@byAlias');

// END Affiches

// Places

Route::group(['middleware' => 'jwt.auth', 'prefix' => 'places/{place}'], function () {
    Route::patch('/publish', 'PlaceController@publish');
    Route::patch('/unpublish', 'PlaceController@unpublish');

    Route::patch('/toReview', 'PlaceController@toReview');
    Route::patch('/withdrawReview', 'PlaceController@withdrawReview');
});

Route::group(['prefix' => 'places/{place}'], function () {
    Route::get('/address', 'PlaceController@getAddress');
});

Route::get('/places/suggest/{search}', 'PlaceController@autoSuggestSearch');

// END Places

// Other

Route::get('countries/withEvents', 'CountryController@listWithEvents');
Route::get('cities/withEventsInCountry/{country}', 'CityController@listWithEventsInCountry');

Route::group(['prefix' => 'mail'], function () {
    Route::post('newCity', 'MailController@newCity');
    Route::post('spb', 'MailController@spb');
});


Route::put('/addresses/{google_place_id}', 'AddressController@makeFromGooglePlaceId')
    ->middleware(['jwt.auth', 'organiser.hasUser']);

Route::post('payments/mollie/{plan}/{organiser_calendar}', 'PaymentController@payment')
    ->middleware('jwt.auth');
Route::post('payments/mollie/{order}', 'PaymentController@mollieWebhook');

Route::post('ticketConfigs/generate', 'TicketConfigController@generate');
Route::get('ticketConfigs/{ticket_config}/freeSpots', 'TicketConfigController@freeSpots');

Route::post('tickets/generate', 'TicketController@generate')
    ->middleware('jwt.auth');

Route::post('tickets/confirm', 'TicketController@confirm')
    ->middleware('jwt.auth');

// END Other


// **********
// Admin zone
// **********

Route::group(['middleware' => ['user.hasRole:admin']], function () {

    // Events

    Route::group(['prefix' => 'events/{event}'], function () {
        Route::get('/votes', 'EventController@getEventVotes');

        Route::patch('/approve', 'EventController@approve');
        Route::patch('/disapprove', 'EventController@disapprove');
        Route::patch('/approveAndPublish', 'EventController@approveAndPublish');
    });

    Cruder::endpoint('eventViews', ['only' => 'index']);

    // END events

    // Organisers

    Route::group(['prefix' => 'organisers/{organiser}'], function () {
        Route::get('/votes', 'OrganiserController@getOrganiserVotes');

        Route::patch('/approve', 'OrganiserController@approve');
        Route::patch('/disapprove', 'OrganiserController@disapprove');
        Route::patch('/approveAndPublish', 'OrganiserController@approveAndPublish');

        Route::put('/attachUser/{user}', 'OrganiserController@attachUser');
        Route::put('/detachUser/{user}', 'OrganiserController@detachUser');

        Route::put('/setDemoLang/{lang?}', 'OrganiserController@setDemoLang');

        Route::get('/forms', 'FormController@index');
        Route::post('/forms/{form}/clone', 'FormController@clone');

        Route::group(['prefix' => '/calendar'], function () {
            Route::delete('/', 'OrganiserCalendarController@destroy');
            Route::patch('/setEndDate/{date}', 'OrganiserCalendarController@setEndDate');
            Route::patch('/addDays/{days}', 'OrganiserCalendarController@addDays');
        });
    });

    Cruder::endpoints(['organisers', 'organiserViews'], ['only' => 'index']);

    // END Organisers

    // Places

    Route::group(['prefix' => 'places/{place}'], function () {
        Route::patch('/approve', 'PlaceController@approve');
        Route::patch('/disapprove', 'PlaceController@disapprove');
        Route::patch('/approveAndPublish', 'PlaceController@approveAndPublish');

        Route::put('/address/{address}', 'PlaceController@setAddress');
        Route::delete('/address', 'PlaceController@removeAddress');
    });

    Cruder::endpoint('placeViews', ['only' => 'index']);

    // END Places

    // Addresses

    Cruder::endpoint('addresses', ['except' => 'show']);
    Cruder::endpoint('addressViews', ['only' => 'index']);

    // END Addresses

    // Tags

    Route::group(['prefix' => 'tags/{tag}'], function () {
        Route::patch('/publish', 'TagController@publish');
        Route::patch('/unpublish', 'TagController@unpublish');

        Route::patch('/publishSetParent/{parent}', 'TagController@publishSetParent');
        Route::patch('/unpublishSetParent/{parent}', 'TagController@unpublishSetParent');
    });

    Route::patch('tags/{child}/toParent/{parent}', 'TagController@setParent');
    Route::delete('tags', 'TagController@deleteMany');
    Route::get('tags/unpublished', 'TagController@getUnpublished');

    // END Tags

    // Formats

    Route::group(['prefix' => 'formats/{format}'], function () {
        Route::patch('/publish', 'FormatController@publish');
        Route::patch('/unpublish', 'FormatController@unpublish');

        Route::patch('/publishSetParent/{parent}', 'FormatController@publishSetParent');
        Route::patch('/unpublishSetParent/{parent}', 'FormatController@unpublishSetParent');
    });


    Route::patch('formats/{child}/toParent/{parent}', 'FormatController@setParent');
    Route::delete('formats', 'FormatController@deleteMany');
    Route::get('formats/unpublished', 'FormatController@getUnpublished');

    // END Formats

    // Other
    Cruder::endpoints(['cities', 'countries', 'plans'], ['except' => 'index']);

    Cruder::endpoint('affiches', ['only' => ['index']]);
    Cruder::endpoint('ticketConfigs', ['only' => 'index']);
    Cruder::endpoint('clients');

    // END Other
});

// **********
// END // Admin zone
// **********

// **********
// CRUD endpoints
// all non-crud routes MUST go above
// **********

Cruder::endpoint('ticketConfigs', ['except' => 'index']);
Cruder::endpoint('ticketConfigs', ['only' => 'index', 'middleware' => 'jwt.auth']);

$organisibleEndpoints = [
    'priceCategories',
    'holidayBreaks',
    'contacts',
    'urls',
    'videoUrls',
    'paymentOptions',
];

$otherEndpoints = [
    'places',
    'tags',
    'formats'
];

Cruder::endpoints($otherEndpoints, [
    'except' => ['index', 'show'],
    'middleware' => ['jwt.auth'],
]);

Cruder::endpoints($organisibleEndpoints, [
    'except' => ['index', 'show'],
    'middleware' => ['jwt.auth', 'organiser.hasUser'],
]);

Cruder::endpoints(array_merge($organisibleEndpoints, $otherEndpoints), [
    'only' => ['index', 'show'],
    // TODO: remove this middleware
    'middleware' => ['model.filterBy'],
]);

Cruder::endpoint('events', ['except' => ['index', 'show'], 'middleware' => ['jwt.auth', 'organiser.hasUser']]);
Cruder::endpoint('events', ['only' => ['show']]);
Cruder::endpoint('eventInstanceViews', ['only' => 'index']);

Cruder::endpoints(['cities', 'countries'], ['only' => 'index']);
Cruder::endpoint('addresses', ['only' => 'show']);
Cruder::endpoint('affiches', ['except' => ['index']]);
Cruder::endpoint('plans', ['only' => 'index']);

Cruder::endpoint('calendars', ['only' => 'show', 'crud' => ['Model' => \App\OrganiserCalendar::class]]);

Cruder::endpoint('locatedEventViews', ['only' => 'index']);
Cruder::endpoint('filterSubscriptions', ['middleware' => ['jwt.auth']]);

Cruder::endpoint('formats', ['except' => ['index', 'show'], 'middleware' => ['user.hasRole:admin']]);

Cruder::endpoint(
    'organisers/{organiser}/media',
    'OrganiserMediaController',
    [
        'only' => ['store', 'index', 'show'],
        'middleware' => ['jwt.auth', 'organiser.hasUser'],
        'crud' => [
            'Model' => \App\Eloquent\Media::class
        ]
    ]
);

Cruder::endpoint('externalOrganiserCalendars', ['only' => ['show', 'store']]);
Cruder::endpoint('externalOrganiserCalendars', [
    'except' => ['show', 'store'],
    'middleware' => ['user.hasRole:admin']
]);

Cruder::endpoint(
    'organisers/{organiser}/forms',
    'FormController',
    [
        'except' => ['index', 'show'],
        'middleware' => ['jwt.auth', 'organiser.hasUser'],
        'crud' => ['Model' => \App\Form::class]
    ]
);

// ::::::TODO:::::
// TODO REMOVE:
Route::get('__gen_email_html/{template}', function ($template) {
    $map = [
        'EventApproved' => ['emails.event_approved',(new \App\Mail\EventApproved(\App\Event::first()))->buildViewData()],
        'PasswordChanged' => ['emails.password_changed', []],
        'ConfirmEmail' => ['emails.confirmation', ['confirmationCode' => '0000', 'email' => 'email@email.ru']],
        'UserCreated' => ['emails.welcome', []],
        'ForgotPassword' => ['emails.forgot_password', ['token' => 'token', 'email' => 'email@email.ru']]
    ];

    if (array_key_exists($template, $map)) {
        return call_user_func_array('view', $map[$template])->render();
    }
});
