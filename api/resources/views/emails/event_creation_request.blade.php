User has requested event creation:
<table>
    @if ($eventId)
        <tr>
            <td>Event id:</td>
            <td>{{$eventId}}</td>
            <td><a href="{{secure_url('/edit-event/' . $eventId)}}">{{secure_url('/edit-event/' . $eventId)}}</a></td>
        </tr>
    @endif
    @if ($organiserId)
        <tr>
            <td>Event id:</td>
            <td>{{$organiserId}}</td>
            <td><a href="{{secure_url('/edit-organiser/' . $organiserId)}}">{{secure_url('/edit-organiser/' . $organiserId)}}</a></td>
        </tr>
    @endif
    @if ($userEmail)
    <tr>
        <td>User email:</td>
        <td>{{$userEmail}}</td>
    </tr>
    @endIf
    <tr>
        <td>User id:</td>
        <td>{{$userId}}</td>
    </tr>
</table>