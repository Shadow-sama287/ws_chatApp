import { WebSocketServer, WebSocket } from "ws";

const PORT = parseInt(process.env.PORT || "8080");
const ws = new WebSocketServer({ port: PORT });
console.log(`WebSocket server running on port ${PORT}`);

interface User {
    socket: WebSocket;
    room: string;
    username: string;
}

let userCount = 0;
let allSockets: User[] = [];

function getUsersInRoom(roomId:string) : string[] {
    return allSockets.filter((u)=>u.room==roomId).map((u)=> u.username);
}

function broadCastMembers(roomId: string): void {
    const members = getUsersInRoom(roomId);
    const message = JSON.stringify({
        type: "members",
        payload: {
            members
        }
    });

    allSockets.forEach((user) => {
        if(user.room === roomId) {
            user.socket.send(message);
        }
    });
}

function boradcastSystem (roomId: string, text: string): void {
    const message = JSON.stringify({
        type: "system",
        payload: {
            message: text
        }
    });

    allSockets.forEach((user) => {
        if (user.room === roomId) {
            user.socket.send(message);
        }
    });
}
 

ws.on('connection', (socket: WebSocket) => {

    userCount = userCount + 1;
    console.log("user connected #" + userCount);

    socket.on('message', (message: string) => {
        // console.log("message sent: \"" + message + "\"");
        const parsedMessage = JSON.parse(message);

        // Join
        if (parsedMessage.type === "join") {
            const {roomId, username} = parsedMessage.payload;

            console.log("User: '" + username + "' joining room: " + roomId);

            // Removing from any pervious joined room if any
            const perviousRoom = allSockets.find(u => u.socket === socket)?. room;

            allSockets = allSockets.filter((u) => u.socket !== socket);
            if (perviousRoom) {
                boradcastSystem(perviousRoom, `${username} left the room`);
                broadCastMembers(perviousRoom);
            }

            allSockets.push({ socket, room: roomId, username});
            boradcastSystem(roomId, `${username} joined the room`);
            broadCastMembers(roomId);
        }

        // chat
        if (parsedMessage.type === "chat") {
            const currentUser = allSockets.find((user) => user.socket == socket);

            if (!currentUser) {
                return;
            }

            const outgoingMessage = JSON.stringify({
                type: "chat",
                payload: {
                    message: parsedMessage.payload.message,
                    sender: currentUser.username
                }
            });

            allSockets.forEach((user) => {
                if (user.room === currentUser.room) {
                    user.socket.send(outgoingMessage);
                }
            });
        }
    });

    socket.on('close', () => {
        // @ts-ignore
        const user = allSockets.find((u) => u.socket === socket);
        allSockets = allSockets.filter((u) => u.socket != socket)
        
        // console.log(allSockets);
        if(user) {
            boradcastSystem(user.room, `${user.username} left the room`);
            broadCastMembers(user.room);
        }

        console.log("User: " + user?.username + " disconnected from room: " + user?.room);
        userCount = userCount - 1;
        console.log("Current User connected #" + userCount);
    });

});