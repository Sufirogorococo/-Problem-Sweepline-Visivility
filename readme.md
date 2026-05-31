
## Sweepline Algorithm Visivility Problem

### A short story

This is a problem done for the subject GEOMETRICAL COMPUTATION on the UPC *Facultad d'Informàtica de Barcelona* (FIB).

The project required me to make a presentation about a problem from a list of computational problems. The only issue was that this specific problem had no documentation not explaination anywhere on the internet - or, at least, i found any.

Soooooo, long story short, instead of making a dull presentation about a random problem that could've taken me 2 hours to make, i spended an entire month trying to solve this specific problem in a reasonable time.

So, yeah, now i want to share this here because I hope someone in the future, may find this useful.

I do not assure if this code is 100% correct and I am completely sure that the code may be optimised furthermore. But I am pretty proud of what I got here and I hope someone would find this cool too.

### The problem

The problem consists on a point P on the plane and a set of segments S.

The segmens DO NOT cross each other and cannot intesect.

The problem consists on finding the segments that are visible from the point in a reasonable time.

### The code

#### Data structures

"vertex" stores info of each vertex.
"SimpleBST" it's a sorted array on wich we search for tracking the visibility of the vertexes.

#### Preprocessing

First we convert the segments of the input JSON file to vertexes and we sort them in polar order.

Before any other inconvenience, we make a preprocess of the degenerate cases (basically, the segments that start and end at the same angle from the point).

Then, we find the initial vertex. This process of finding the ideal vertex from which start the sweepline can be improved, because right now, we search for what i call a "perfect vertex".
A perfect vertex is that, where if you cast a ray from the point P to the chosen vertex, no other segment is on the way of that ray. This, of course, can lead to some cases to be impossible to compute, giving an error (for example, a circle of overlaping segments, will make this not work). So, yea, this is a problem that I found a good time-efficient solution but this is the cost I had to pay.

#### Main

Then, we initialise the data structures and proceed to compute vertex by vertex.

There are more detailed explainations on the comments of the code, but according of some conditions, each vertex is visible or not and we put them in our data structures util we see the segment closes or not (to be honest, it's been like half a year since i wrote the code and I struggle now to understand what i did, but I think everything is pretty clear (i hope so)).

### Time complexity

If this code was done somewhere else, like C++, the code is theoretically of a time complexity of O(n log n ). But the project was made in javascript because of the visual info it provides with HTML.

This can be considered a prove of a concept. Right now the cost of this thing is O(n^2) because the simpleBST is not really a BST. But if it is, the code will be very optimized.

And that is enough for me... Because this was the main issue: find an algotithm fast enough. 
Also, rememer that this project did not required a single line of code but i wanted to make a demo for it, because i found it cool to solve a problem that i did not find anything on the internet.

### Execute the code

Simply execute the HTML file and enjoy!

### License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.