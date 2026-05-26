for the following task, do not change any functionality, UI elements, etc at all for the end user.

- reorder/merge/structure imports

- remove unused variables and imports

- add (or fix) type annotations as necessary

- add semicolons as much as possible (if a semicolon can be added, add it)

- reorder items inside a function if needed

- use 4 spaces for all indents

- remove absolutely any comments and excessive newlines past two newlines in a row (i.e. anything greater than "\n\n")

- remove all newlines in actual jsx elements (solely should exist "\n", even "\n\n" not allowed)

(also avoid using import type React or * as React from react, only use specific imports)

- simply logic as necessary, do not make any sudden jumps or things that would make a huge change for end users (ex. simple logic can be if usestate is used but never changed, declare as const instead)

- use no single quotes, only double quotes as much as possible

do it for the page: assignment/test/[id]/gradebook