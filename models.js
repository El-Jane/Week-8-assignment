const { Schema, model, ObjectId } = require("mongoose");

const todoSchema = new Schema(
  {
    task: String,
    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    toJSON: {
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

const Todo = model("Todo", todoSchema);

module.exports = {
  Todo,
};
