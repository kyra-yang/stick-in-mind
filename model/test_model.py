from model.model import encode_note, matches_sort

notes = [
    {
        "id": 1,
        "content": "Watch The Hunger Games",
        "update_version": 1
    },
    {
        "id": 2,
        "content": "Learn Java",
        "update_version": 1
    },
    {
        "id": 3,
        "content": "Buy a new laptop",
        "update_version": 1
    }
]
encoded_notes = encode_note(notes)

assert len(encoded_notes) == len(notes)
assert len(encoded_notes[0]["content"]) == 384

while True:
    title = input("Enter website title: ")

    if title.lower() == "q":
        break

    print(matches_sort(title, encoded_notes))