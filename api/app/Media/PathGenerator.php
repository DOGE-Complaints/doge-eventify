<?php

namespace App\Media;

use Spatie\MediaLibrary\Models\Media;

class PathGenerator implements \Spatie\MediaLibrary\PathGenerator\PathGenerator
{
    /**
     * Get a (unique) base path for the given media.
     * @param Media $media
     * @return string
     */
    protected function getBasePath(Media $media): string
    {
        return sprintf('%s/%s/%s', class_basename($media->model_type), $media->model_id, $media->getKey());
    }

    /**
     * Get the path for the given media, relative to the root storage path.
     * @param Media $media
     * @return string
     */
    public function getPath(Media $media): string
    {
        return $this->getBasePath($media) . '/';
    }

    /**
     * Get the path for conversions of the given media, relative to the root storage path.
     * @param Media $media
     * @return string
     */
    public function getPathForConversions(Media $media): string
    {
        return $this->getBasePath($media) . '/conversions/';
    }

    /**
     * Get the path for responsive images of the given media, relative to the root storage path.
     * @param Media $media
     * @return string
     */
    public function getPathForResponsiveImages(Media $media): string
    {
        return $this->getBasePath($media) . '/responsive/';
    }
}
