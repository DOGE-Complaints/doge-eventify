<?php

namespace App\Eloquent\Concerns;

use App\Enums\ReviewStatusEnum;
use App\Mail\EventReview;
use Mail;

/**
 * @mixin \Shanginn\Postgresql\Eloquent\Model
 */
trait HasReviewStatus
{
    protected function setStatus($status)
    {
        if (in_array($status, ReviewStatusEnum::getAll())) {
            $this->status = $status;
            $this->forceSave();
        }

        return $this;
    }

    public function withdrawReview()
    {
        return $this->setStatus(ReviewStatusEnum::NULL);
    }

    public function toReview()
    {
        return $this->setStatus(ReviewStatusEnum::IN_REVIEW);
    }

    public function approve()
    {
        return $this->setStatus(ReviewStatusEnum::APPROVED);
    }

    public function disapprove()
    {
        return $this->setStatus(ReviewStatusEnum::DISAPPROVED);
    }

    /**
     * Scope a query to only approved.
     *
     * @param \Illuminate\Database\Eloquent\Builder $query
     * @return \Illuminate\Database\Eloquent\Builder
     */
    public function scopeApproved($query)
    {
        return $query->where('status', '=', ReviewStatusEnum::APPROVED);
    }

    public function approveAndPublish()
    {
        $this->published = true;
        $this->status = ReviewStatusEnum::APPROVED;
        $this->forceSave();

        return $this;
    }
}