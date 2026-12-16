<?php

namespace App\Media;

use Spatie\MediaLibrary\UrlGenerator\LocalUrlGenerator;

class MediaUrlGenerator extends LocalUrlGenerator
{
    /*
     * Get the path to the requested file relative to the root of the media directory.
     */
    public function getPathRelativeToRoot(): string
    {
        $path = is_null($this->conversion) ?
            $this->pathGenerator->getPath($this->media) . $this->media->file_name :
            $this->pathGenerator->getPathForConversions($this->media)
                . $this->conversion->getName()
                . '.' . $this->conversion->getResultExtension($this->media->extension);

        return $path;
    }
}