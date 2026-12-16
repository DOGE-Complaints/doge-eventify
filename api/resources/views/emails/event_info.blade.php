<table>
    <tr>
        <td>Edit event link:</td>
        <td>{{Request::root()}}/edit-event/{{$event->id}}</td>
    </tr>
    <tr>
        <td>Event id:</td>
        <td>{{$event->id}}</td>
    </tr>
    <tr>
        <td>User email:</td>
        <td>{{$event->creator->email}}</td>
    </tr>
    <tr>
        <td>User id:</td>
        <td>{{$event->creator->id}}</td>
    </tr>
</table>