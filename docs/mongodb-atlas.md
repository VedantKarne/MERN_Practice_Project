# MongoDB Atlas Concepts & Setup

## 1. How Databases and Collections are Created
If you change your connection string to point to a brand new database (e.g., `TaskFlowDB`), **you do not need to manually create the collections** (like `users`, `projects`, etc.) in MongoDB Atlas.

You guessed it right! When you restart your Node.js/Express server, **Mongoose** handles this automatically. The very first time you try to save a document (for example, registering a new user), Mongoose will look at your schema, automatically create the `users` collection inside the new database if it doesn't already exist, and then insert the data.

## 2. Why Data Defaults to the `test` Database
When you connect to MongoDB, the connection string dictates which database to use. If your `.env` file URI looks like this:
`MONGODB_URI=mongodb+srv://username:password@cluster0.175k1go.mongodb.net/`

Because there is nothing specified after the final slash (`/`), MongoDB automatically defaults to dumping all your collections into a default placeholder database named **`test`**.

**How to fix it:**
To store your data in a properly named database, just add the name after the final slash in your `.env` file:
`MONGODB_URI=mongodb+srv://username:password@cluster0.175k1go.mongodb.net/TaskFlowDB`

Once you save that and restart your backend, MongoDB will automatically create `TaskFlowDB` for you, and all new data will be stored there instead.

## 3. What are `local`, `admin`, and `test` Databases?
When you open MongoDB Compass or Atlas, you will always see these default databases:

1. **`test`**: A default, empty sandbox database that MongoDB provides out-of-the-box in case you forget to name your own database in the connection string.
2. **`admin`**: A **system database**. It stores administrative data, database users, passwords, and server-level roles. You don't store your app data here. 
3. **`local`**: Another **system database**. It stores data strictly for that specific server node. For example, it holds the `oplog` (operations log), which is a continuous record of every single change made to the database. MongoDB uses this log behind the scenes to sync data across multiple backup servers so you don't lose data if a server crashes. You should never manually edit data in `local`.

## 4. What Happens to Manually Created Collections and Documents?
**Short answer:** They are completely safe. Mongoose will **not** overwrite or delete them.

**Detailed answer:**
Mongoose and MongoDB are non-destructive by default. 
- If you manually create a collection in Atlas (e.g., `tasks`) and then start your backend, Mongoose will see that the `tasks` collection already exists and simply connect to it without wiping it.
- If you manually insert documents into a collection, those documents remain entirely untouched.
- **The Catch (Schema Validation):** While Mongoose won't delete your manual documents, you must be careful that the data you manually insert matches the Mongoose Schema definitions in your backend code. If you manually insert a document that is missing a "required" field according to your backend schema, Mongoose will throw a validation error later if your application ever tries to fetch, update, and save that specific document.
