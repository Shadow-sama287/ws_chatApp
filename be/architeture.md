// Parsed Message
// What User can send:
/*
 1. for room joining
    {
        "type": "join",
        "payload": {
            "roomId": ""
        } 
    }

 2. for sending message
    {
        "type": "chat",
        "payload": {
            "message": ""
        }
    }
*/

// What server can send / User receive's:
/*
 1. message
    {
        "type": "chat",
        "payload": {
            "message": ""
        }
    }
*/