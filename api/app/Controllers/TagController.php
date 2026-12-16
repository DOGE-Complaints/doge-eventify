<?php

namespace App\Controllers;

use App\Http\Controllers\Controller;
use App\Tag;
use Illuminate\Http\Request;
use Kalnoy\Nestedset\Collection;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

class TagController extends Controller
{
    /**
     * Display published tags as tree
     *
     * @return \Illuminate\Http\Response
     */
    public function asTree()
    {
        /** @var Collection $tags  */
        $tags = Tag::wherePublished(true)->get();

        return response($tags->sortBy('title')->toTree());
    }

    /**
     * Display all tags as tree
     *
     * @return \Illuminate\Http\Response
     */
    public function allAsTree()
    {
        /** @var Collection $published  */
        $published = Tag::wherePublished(true)->get();

        /** @var Collection $unpublished  */
        $unpublished = Tag::wherePublished(false)->get();

        return response([
            'published' => $published->sortBy('title')->toTree(),
            'unpublished' => $unpublished->sortBy('title')->values()->toArray()
        ]);
    }

    public function setParent(Tag $child, Tag $parent)
    {
        $parent->appendNode($child);

        return response($child);
    }

    public function deleteMany(Request $request)
    {
        Tag::destroy($request->get('ids', []));

        $tags = is_null($published = $request->get('published', null)) ?
            Tag::get() :
            Tag::wherePublished($published)->get();

        return response($tags->sortBy('title')->toTree());
    }

    /**
     * Publishing event
     *
     * @param  Tag $tag
     * @return \Illuminate\Http\Response
     */
    public function publish(Tag $tag)
    {
        if (!\Auth::user()->canUpdate($tag)) {
            throw new AccessDeniedHttpException();
        }

        return response($tag->publish());
    }

    /**
     * Unpublish event
     *
     * @param  Tag $tag
     * @return \Illuminate\Http\Response
     */
    public function unpublish(Tag $tag)
    {
        if (!\Auth::user()->canUpdate($tag)) {
            throw new AccessDeniedHttpException();
        }

        return response($tag->unpublish());
    }

    /**
     * Publishing event
     *
     * @param  Tag $tag
     * @return \Illuminate\Http\Response
     */
    public function publishSetParent(Tag $tag, Tag $parent)
    {
        if (!\Auth::user()->canUpdate($tag)) {
            throw new AccessDeniedHttpException();
        }

        $parent->appendNode($tag->publish());

        return response($tag);
    }

    /**
     * Unpublish event
     *
     * @param  Tag $tag
     * @return \Illuminate\Http\Response
     */
    public function unpublishSetParent(Tag $tag, Tag $parent)
    {
        if (!\Auth::user()->canUpdate($tag)) {
            throw new AccessDeniedHttpException();
        }

        $parent->appendNode($tag->unpublish());

        return response($tag);
    }

    public function getUnpublished()
    {
        return response(Tag::wherePublished(false)->get());
    }
}