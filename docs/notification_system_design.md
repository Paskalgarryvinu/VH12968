# Stage 3 (Expanded)

- **Query Accuracy:** The query "WHERE studentID = 1042 AND isRead = false ORDER BY createdAt ASC;" is correct for fetching unread notifications for student 1042, showing oldest first.

- **Why it is slow:** If there is no index on the columns used in the WHERE clause, the database must scan every row (a full table scan). With millions of rows this is very slow — like looking through every item in a messy room.

- **Counter-Advice Evaluation:** Adding an index to every column is bad: many indexes slow down inserts/updates, use extra disk space, and the database can only use a limited number of indexes per query. Create indexes thoughtfully.

- **The Optimization:** Add a composite index that helps the query above:

  CREATE INDEX idx_student_unread_created ON notifications (studentID, isRead, createdAt);

- **7-Day Query:** Students who received a placement-related notification in the last 7 days:

  SELECT DISTINCT studentID
  FROM notifications
  WHERE notificationType IN ('Event','Result','Placement')
    AND createdAt >= NOW() - INTERVAL '7 days';

# Stage 4 (Expanded)

- **Shortcomings:** Doing 50,000 notifications in one synchronous loop will block the server, cause timeouts, and if it crashes halfway there is no clean resume point. Users may get duplicate or missing notifications.

- **Redesign Pseudocode:** Process in batches and save progress so it can resume safely:

```js
const BATCH = 1000;
let offset = readProgressFromDb() || 0;
while (true) {
  const users = getUsers(offset, BATCH);
  if (users.length === 0) break;
  markBatch(offset, 'processing');
  try {
    users.forEach(sendNotification);
    markBatch(offset, 'success');
    offset += BATCH;
    saveProgress(offset);
  } catch (e) {
    markBatch(offset, 'pending');
    break; // retry later
  }
}
```

This keeps memory use low, avoids long blocking requests, and records progress so work can continue safely after failures.
