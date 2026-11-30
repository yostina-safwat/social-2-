# DB Design

## User

- id
- userName
- email
- password
- phoneNumber
- gender
- provider
- bio
- profilePicturePath
- isPrivate Boolean (public / private profile)
- createdAt
- updatedAt
- fcmTokens [ array of device tokens, unique values ]
- isDeleted

## Post

- id
- content
- userId
- createdAt
- updatedAt
- isDeleted
- commentsCounts
- reactionsCounts
- allowsComments Boolean

## Comment/Reply

- id
- content
- userId
- postId
- parentId
- createdAt
- updatedAt
- isDeleted
- reactionsCounts

## Reaction

- id
- userId
- refId [ postId, commentId]
- onModel ["Post", "Comment"]
- type ENUM('Like','Love','Care','Angry')
- createdAt
- updatedAt

## Follow

- id
- followerId [ userId ]
- followingId [ userId ]
- status ENUM('pending','accepted') [ pending: follow request waiting for a private account ]
- createdAt
- updatedAt
- unique index [ followerId, followingId ]

## Notification

- id [ notification_id ]
- recipientId [ userId, the user who receives the alert ]
- senderId [ userId, the user who caused it ]
- type ENUM('follow','follow_request','follow_accepted','comment','reply')
- targetId [ the related entity: the sender for follow types, the post for comment and reply ]
- isRead BOOLEAN [ default false ]
- createdAt
- index [ recipientId, createdAt ]
- index [ recipientId, isRead ]
