from transformers import BertTokenizer, BertForSequenceClassification, Trainer, TrainingArguments
from datasets import load_dataset

# Load your labeled command dataset (commands.csv)
dataset = load_dataset("csv", data_files={"train": r"C:\Users\asvaj\learning-app-accessible\ml\commands.csv"})


# Load BERT tokenizer and model
tokenizer = BertTokenizer.from_pretrained("bert-base-uncased")
model = BertForSequenceClassification.from_pretrained("bert-base-uncased",
                                                      num_labels=number_of_unique_actions)

# Tokenize data
def tokenize(batch):
    return tokenizer(batch["command"], truncation=True, padding=True)
dataset = dataset.map(tokenize, batched=True)
dataset = dataset.rename_column("action", "labels")
dataset.set_format("torch", columns=["input_ids", "attention_mask", "labels"])

# Training arguments
training_args = TrainingArguments(
    output_dir="../models/bert_intent_model",
    evaluation_strategy="epoch",
    per_device_train_batch_size=8,
    num_train_epochs=3
)

# Trainer setup
trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=dataset["train"]
)

# Train and save model
trainer.train()
trainer.save_model("../models/bert_intent_model")
