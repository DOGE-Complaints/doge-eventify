<?php

use App\Enums\AgeCategoryEnum;
use App\Enums\EventAudienceEnum;
use Illuminate\Contracts\Support\Arrayable;

if (! function_exists('array_replace_value')) {
    /**
     * Search and replace array elements by value
     *
     * @param  array   $array
     * @param  string  $search
     * @param  string  $replace
     * @return array
     */
    function array_replace_value($array, $search, $replace)
    {
        return array_replace(
            $array,
            array_fill_keys(
                array_keys($array, $search),
                $replace
            )
        );
    }
}

if (! function_exists('ll')) {
    /**
     * Localize. Get me language string from
     * this language array
     *
     * @param array|\Illuminate\Contracts\Support\Arrayable $translations
     * @param string $fallback
     * @return string
     */
    function ll($translations, $fallback = 'en')
    {
        $translations = $translations instanceof Arrayable ? $translations->toArray() : (array) $translations;

        return $translations[App::getLocale()] ?? $translations[$fallback] ?? array_pop($translations);
    }
}
if (! function_exists('getUrlType')) {
    /**
     * Parses url and returns icon name for the link
     *
     * @param string $url
     * @return string
     */
    function getUrlType($url)
    {
        $parsedUrl = parse_url(
            starts_with($url, 'http') || starts_with($url, 'https') ? $url : 'http://' . $url,
            PHP_URL_HOST
        );

        switch (str_replace('www.', '', $parsedUrl)) {
            case 'twitter.com':
                return 'twitter';
            case 'instagram.com':
                return 'instagram';
            case 'fb.com':
            case 'facebook.com':
                return 'facebook';
            case 'youtube.com':
                return 'youtube';
            case 'vk.com':
            case 'vkontakte.com':
                return 'vkontakte';
            default:
                return 'globe';
        }
    }
}

if (! function_exists('eventAudienceFromAgeCategories')) {
    /**
     * Calculates event audience values
     * based on age categories
     *
     * @param $ageCategories
     * @return mixed
     */
    function eventAudienceFromAgeCategories($ageCategories)
    {
        return collect($ageCategories)->reduce(function ($acc, $category) {
            if ($acc === EventAudienceEnum::FAMILY) {
                return $acc;
            }

            switch ($category) {
                case AgeCategoryEnum::BABY:
                case AgeCategoryEnum::TODDLER:
                case AgeCategoryEnum::PRIMARY:
                case AgeCategoryEnum::TEEN:
                    return $acc === EventAudienceEnum::ADULTS ? EventAudienceEnum::FAMILY : EventAudienceEnum::KIDS;

                case AgeCategoryEnum::JUNIOR:
                case AgeCategoryEnum::ADULT:
                case AgeCategoryEnum::SENIOR:
                    return $acc === EventAudienceEnum::KIDS ? EventAudienceEnum::FAMILY : EventAudienceEnum::ADULTS;

                default:
                    return $acc;
            }
        }, null);
    }
}