import { WebSocketServer } from 'ws';
import http from 'http';
import url from 'url';
import uuid from 'uuid'

const server = http.createServer();
const wss = new WebSocketServer({ server });
const port = 9007;

const connections: any = {};
const users: any = {};

const broadcast = () => {
    Object.keys(connections).forEach(id => {
        const connection = connections[id];
        const message = JSON.stringify(users);
        connection.send(message);
    })
}

const handleMessage = (bytes: any, id: string) => {
    const user = users[id];
    const message = JSON.parse(bytes.toString());
    user.state = message;

    broadcast();
    console.log(`${user.username} updated their state ${JSON.stringify(user.state)}`)
}

const handleClose = (id: string) => {

    console.log(`${users[id].username} disconnected`);
    delete connections[id];
    delete users[id];

    broadcast();
}

wss.on('connection', (connection, request) => {
    // get query url: wss//localhost:8002?username=dann
    const { username } = url.parse(request.url!, true).query;
    const id = uuid.v4()

    connections[id] = connection;
    users[id] = {
        username,
        state: {}
    }

    connection.on('message', message => handleMessage(message, id))
    connection.on('close', () => handleClose(id))
    console.log(username, id);
});

server.listen(port, () => {
    console.log(`Websocket server is running on port ${port}`)
});
