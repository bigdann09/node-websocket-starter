import throttle from "lodash.throttle";
import { useEffect, useRef } from "react";
import useWebSocket from "react-use-websocket"
import { Cursor } from "../components/Cursor";

const renderCursors = users => {
    return Object.keys(users).map(uuid => {
        const user = users[uuid];
        return (
            <Cursor key={uuid} point={[user.state.x, user.state.y]} />
        )
    })
}

const renderUsersList = users => {
    return (
        <ul>
            {Object.keys(users).map(uuid => {
                return <li key={uuid}>{JSON.stringify(users[uuid])}</li>
            })}
        </ul>
    )
}

export const Home = ({ username }) => {
    const WS_URL = "ws://localhost:9007";
    const { sendJsonMessage, lastJsonMessage } = useWebSocket(WS_URL, {
        queryParams: { username }
    });

    const sendJsonMessageThrottled =  useRef(throttle(sendJsonMessage, 150));
    useEffect(() => {
        // ask to send everyone's state, the second we load a component
        sendJsonMessage({
            x: 0,
            y: 0
        });

        window.addEventListener("mousemove", e => {
            sendJsonMessageThrottled.current({
                x: e.clientX,
                y: e.clientY
            })
        });
    }, []);

    if (lastJsonMessage) {
        return <>
            {renderCursors(lastJsonMessage)}
            {renderUsersList(lastJsonMessage)}
        </>
    }

    return (
        <h1><b>Hello</b>, {username}</h1>
    )
}
