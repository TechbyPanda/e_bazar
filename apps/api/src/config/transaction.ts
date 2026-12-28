import mongoose from "mongoose";

// Every query inside runInTransaction joins the transaction by itself, so repositories don't pass a session around.
mongoose.set("transactionAsyncLocalStorage", true);

// All of the writes in `work` happen, or none of them. It can run more than once: MongoDB starts it again when two
// transactions change the same document. So nothing else may happen inside, such as sending an email.
export function runInTransaction<TResult>(work: () => Promise<TResult>): Promise<TResult> {
  return mongoose.connection.transaction(work);
}
