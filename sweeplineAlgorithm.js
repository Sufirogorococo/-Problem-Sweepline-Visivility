
// ==================== CLASSES ==================== //

/**
 * CONSISTS OF:
 * x,y  --  coordinates
 * v2   --  the pair vertex
 * v    --  -1 if not visited, 0 if not visible, 1 if visible
 * d    --  distance from p
 * a    --  angle respect p
 * 
 * t    --  times computed the vertex
 */
class vertex {
    // SET x, y, v, d, a
    constructor(x, y, point) {
        this.x = x;
        this.y = y;
        this.v2 = null;
        this.v = -1;
        this.d = computeDistance(x, y, point.x, point.y);
        this.a = computeAngle(point.x, point.y, x, y);

        this.t = 0;
    }

    // SET THE PAIR OF THE VERTICES
    setPair(v2) {
        this.v2 = v2;
    }
}

class SimpleBST {
    constructor(compareFn) {
        this.compare = compareFn;
        this.data = [];
    }

    insert(v) {
        let lo = 0, hi = this.data.length;
        while (lo < hi) {
            let mid = Math.floor((lo + hi) / 2);
            if (this.compare(this.data[mid], v) < 0) lo = mid + 1;
            else hi = mid;
        }
        this.data.splice(lo, 0, v);
    }

    remove(v) {
        const index = this.data.findIndex(el => el === v ||
            (el.x === v.x && el.y === v.y && el.v2 && v.v2 && el.v2.x === v.v2.x && el.v2.y === v.v2.y));
        if (index !== -1) this.data.splice(index, 1);
    }

    min() {
        return this.data[0];
    }

    max() {
        return this.data.length > 0 ? this.data[this.data.length - 1] : null;
    }

    print(label = "BST") {
        console.log(`\n[${label}] (${this.data.length} elementos)`);
        this.data.forEach((v, i) => {
            if (v && typeof v.x !== "undefined" && typeof v.y !== "undefined")
                console.log(`${i}: (${v.x}, ${v.y})  a=${v.a.toFixed(3)}  d=${v.d.toFixed(2)}  v=${v.v}`);
            else
                console.log(`${i}:`, v);
        });
    }

    toArray() {
        return [...this.data];
    }

    getSize() {
        return this.data.length;
    }
}


// ==================== PREPROCESSING ==================== //

function preprocessData(point) {
    console.log("=== Preprocessing Data ===");

    // VERTEX LIST
    let vertices = [];

    // WE GET EVERY SEGMENT OF THE INPUT
    inputJSON.segments.forEach(seg => {
        // CREATE THE 2 VERTICES OF THE INPUT
        let v1 = new vertex(seg.from.x, seg.from.y, point);
        let v2 = new vertex(seg.to.x, seg.to.y, point);

        // WE JOIN THEM
        v1.setPair(v2);
        v2.setPair(v1);

        vertices.push(v1);
        vertices.push(v2);
    });

    // SORT BY ANGLE, ELSE, BY DISTANCE
    vertices.sort((a, b) => {
        if (Math.abs(a.a - b.a) > 1e-9) return a.a - b.a;
        //return a.d - b.d;
        return a.d - b.d;
    });
    // PRINT INFO
    console.log("VERTEX SORTED:");
    vertices.forEach(v => {
        console.log(`(${v.x}, ${v.y})  a=${v.a.toFixed(3)}  d=${v.d.toFixed(2)}`);
    });

    return vertices;
}

/** * PRIORITY: 
 * 1: START VERTEX OF SEGMENTS THAT START AND END ON THE SAME ANGLE 
 * 2: VERTEXES THAT END FROM FURTHEST TO NEAREST
 * 3: VERTEXES THAT START FROM NEAREST TO FURHTEST 
 * 4: END VERTEX OF SEGMENTS THAT START AND END ON THE SAME ANGLE 
 */
function processDegenerate(vertices, point, isClockwise) {
    let vertAux = [];
    for (let i = 0; i < vertices.length; ++i) {
        let j = i, offset = 0; let angle = vertices[j].a;

        let vertexFirst = new SimpleBST();
        let sameFirst = new SimpleBST();
        let vertexLast = new SimpleBST();

        if (isClockwise >= 0) {
            // FROM NEAREST TO FURTHEST 
            vertexFirst = new SimpleBST((a, b) => a.d - b.d);
            sameFirst = new SimpleBST((a, b) => a.d - b.d);
            // FROM FURTHEST TO NEAREST 
            vertexLast = new SimpleBST((a, b) => b.d - a.d);
        } else {
            // FROM NEAREST TO FURTHEST
            vertexFirst = new SimpleBST((a, b) => b.d - a.d);
            sameFirst = new SimpleBST((a, b) => b.d - a.d);
            // FROM FURTHEST TO NEAREST 
            vertexLast = new SimpleBST((a, b) => a.d - b.d);
        }


        while (Math.abs(vertices[j].a - angle) < 1e-9) {
            // STARTS && ENDS ON THIS ANGLE? 
            if (Math.abs(vertices[j].a - vertices[j].v2.a) < 1e-9 && vertices[j].v == -1) {
                // VISIBLE 
                if (j == i) {
                    console.log(vertices[j].x + " " + vertices[j].y + " DEGEN SEGMENT VISIBLE IT " + i);
                    vertices[j].v = 1;
                    vertices[j].v2.v = 1;
                    sameFirst.insert(vertices[j]);
                    sameFirst.insert(vertices[j].v2);
                } else {
                    console.log(vertices[j].x + " " + vertices[j].y + " DEGEN SEGMENT NO VISIBLE IF " + i);
                    vertices[j].v = 0;
                    vertices[j].v2.v = 0;
                    sameFirst.insert(vertices[j]);
                    sameFirst.insert(vertices[j].v2);
                }
            }
            // IF THE VERTEX STARTS AND HAS ITS PAIR ELSEWHERE 
            else if (!isStartVertex(point, vertices[j], isClockwise) && vertices[j].v == -1) vertexFirst.insert(vertices[j]), console.log(vertices[j].x + " " + vertices[j].y + " STARTS IT " + i);
            // IF THE VERTEX ENDS AND HAS ITS PAIR ELSEWHERE 
            else if (vertices[j].v == -1) vertexLast.insert(vertices[j]), console.log(vertices[j].x + " " + vertices[j].y + " ENDS IT " + i);
            ++offset;
            j = iterate(j, vertices, 1, 1);
        }
        // IF IS CLOCKWISE: sameFirst, vertexLast, vertexFirst, sameLast 
        if (isClockwise >= 0) {
            sameFirst.toArray().forEach(v => vertAux.push(v));
            vertexLast.toArray().forEach(v => vertAux.push(v));
            vertexFirst.toArray().forEach(v => vertAux.push(v));
        }
        // IF IS CCLOCKWISE: sameLast, vertexFirst, vertexLast, sameFirst 
        else {
            vertexFirst.toArray().forEach(v => vertAux.push(v));
            vertexLast.toArray().forEach(v => vertAux.push(v));
            sameFirst.toArray().forEach(v => vertAux.push(v));
        }
        i = iterate(i, vertices, 1, offset - 1);
    }
    return vertAux;
}

function findVertex(vertices, isClockwise, point) {

    let it = -1; let invalid1 = -1; let invalid2 = vertices.length;
    let openSegments = 0;

    for (let i = 0; i < vertices.length; ++i) {
        // IF THE SEGMENT STARTS AND ENDS ON THIS ANGLE IS NOT COUNTED
        if (Math.abs(vertices[i].a - vertices[i].v2.a) >= 1e-9) {
            let start = isStartVertex(point, vertices[i], isClockwise);
            vertices[i].t += 1;
            // == CASE 1 == // Start of a vertex that is not counted
            if (!start && vertices[i].v2.t != 1) {
                if (openSegments == 0) it = i;
                ++openSegments;
            }
            // == CASE 2 == // End of a vertex that is started
            else if (start && vertices[i].v2.t == 1) {
                if (openSegments == 1) it = i;
                --openSegments;
            }
            // == CASE 3 == // Start of a vertex that has been counted
            else if (!start && vertices[i].v2.t == 1) {
                if (openSegments == 0) it = i;
                invalid2 = i;
                console.log(it);
                return it;
            }
            // == CASE 4 == // End of a vertex that hasn't been counted
            else if (start && vertices[i].v2.t != 1) {
                if (openSegments == 1) it = i;
                invalid1 = i;
                it = -1;
            }
        }

    }
    console.log(it);
    return it;
}

// RETURNS DISTANCE BETWEEN TWO POINTS
function computeDistance(x1, y1, x2, y2) {
    var dx = x1 - x2;
    var dy = y1 - y2;
    return Math.sqrt(dx * dx + dy * dy);
}

// RETURNS THE ANGLE 
function computeAngle(px, py, x, y) {
    let angle = Math.atan2(y - py, x - px);
    if (angle < 0) angle += 2 * Math.PI;
    return angle;
}

// MAKES THE DETERMINANT OF 2 POINTS
function determinant(ax, ay, bx, by, cx, cy) {
    return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

function iterate(it, vertices, isClockwise, offset) {

    if (isClockwise >= 0) for (let i = 0; i < offset; ++i) {
        it += 1;
        if (it == vertices.length) it = 0;
    }
    else for (let i = 0; i < offset; ++i) {
        it -= 1;
        if (it == -1) it = vertices.length - 1;
    }

    return it;
}

function isStartVertex(p, v, isClockwise) {
    const v2 = v.v2;
    //const det = (v.x - p.x) * (v2.y - p.y) - (v.y - p.y) * (v2.x - p.x);
    const det = determinant(p.x, p.y, v.x, v.y, v2.x, v2.y);

    // CW
    if (isClockwise < 0)
        return det > 0;

    // CCW
    return det < 0;
}

// ==================== MAIN ==================== //

function mainSweepline(point) {

    // STEP 0: DECLARATION OF THE DATA STRUCTURES WE WILL BE USING

    // SET OF VERTICES SORTED BY ANGLE
    const vertexSetAng = new SimpleBST((a, b) => a.a - b.a);

    // SET OF VERTICES SORTED BY ANGLE VISIBLE
    const vertexSetVis = new SimpleBST((a, b) => a.a - b.a);

    // SET OF VERTICES SORTED BY ANGLE NOT VISIBLE
    const vertexSetInv = new SimpleBST((a, b) => a.a - b.a);

    // STEP 1: PREPROCESS THE DATA
    /**
     *  For each vertex of every segment, we will get its distance,
     *  angle, and sort them in a balanced BST for logarithminc search
     *  time. 
     */

    // READ THE INPUTS AND SORT THEM ON A BST
    let vertices = preprocessData(point);

    // STEP 2: DETERMINE THE ROTATION
    /**
     * If is clockwise, this means point p has nothing on the ray
     * casted at angle = 0.
     * Else, this means it intersects something wuen angle = 0;
     */


    let i = findVertex(vertices, 1, point);

    // DETERMINE WETHER WE HAVE TO GO CLOCKWISE OR CONTERCLOCKWISE
    let isClockwise = 0;
    let det = determinant(point.x, point.y, vertices[i].x, vertices[i].y, vertices[i].v2.x, vertices[i].v2.y);

    if (det >= 0) isClockwise = 1;
    if (det < 0) isClockwise = -1;

    console.log("ROTATION VALUE: " + isClockwise);
    console.log("FIRST VERTEX: " + vertices[i].x + " " + vertices[i].y);

    console.log("LENGTH BEFORE TREATING DEGENERATE: " + vertices.length);
    for (let i = 0; i < vertices.length; ++i) console.log(vertices[i].x + " " + vertices[i].y);

    vertices = processDegenerate(vertices, point, isClockwise);

    console.log("LENGTH BEFORE TREATING DEGENERATE: " + vertices.length);
    for (let i = 0; i < vertices.length; ++i) console.log(vertices[i].x + " " + vertices[i].y);


    // STEP 3: ITERATE THROUGH THE LIST OF VERTICES
    /**
      * IF THE SEGMENT STARTS:
      *      IF THE SET IS EMPTY, WE SEE IT
      *      IF IT'S THE MIN DISTANCE, WE SEE IT
      *      ELSE WE DON'T SEE IT
      * 
      * IF THE SEGMENT ENDS:
      *      IF THE VERTEX IS THE MIN DISTANCE, WE SEE IT
      *      ERRASE IT:
      *          THE MIN VERTEX NOW CAN BE SEEN
    */

    let it = i;
    let fv = null;

    while (vertices[it].t != 2) {
        console.log("=========================== ITERATION: " + it);
        if (fv != null) console.log(" >> FIRST EDGE: " + fv.x + " " + fv.y);

        // GET IF SEGMENT ENDS OR STARTS
        let isEnd = 0;
        if (vertices[it].v2.v != -1) isEnd = 1;

        // CALCULATE DETERMINANT IF THE NEW VERTEX IS VISIBLE OR NOT VISIBLE
        let d = 0;
        if (fv != null) {
            d = determinant(fv.x, fv.y, fv.v2.x, fv.v2.y, vertices[it].x, vertices[it].y);
            console.log("        VERTEX " + vertices[it].x + " " + vertices[it].y + " IS " + d);
            console.log("        WITH RESPECT OF " + fv.x + " " + fv.y + " AND " + fv.v2.x + " " + fv.v2.y);
        }

        // DEGENERATE CASE ALREADY TREATED
        if (vertices[it].v != -1) console.log("SEGMENT THAT STARTS AND ENDS ON THE SAME ANGLE");
        // ====== SEGMENT START ====== //
        else if (!isEnd) {
            // ADD THE VERTEX
            vertexSetAng.insert(vertices[it]);

            // === CASE 1 === //
            // IF IT'S THE ONLY ELEMENT, IT'S VISIBLE
            if (vertexSetAng.getSize() == 1) {
                // MARK IT AS VISIBLE
                vertices[it].v = 1;
                // ADD IT TO THE VISIBLE BST
                vertexSetVis.insert(vertices[it]);
                // THE NEWEST VISIBLE FACE IS THIS ONE
                fv = vertices[it];
            }
            // === CASE 2 === //
            // IF THE DETERMINANT IS POSITIVE, IT'S VISIBLE
            else if ((d >= 0 && isClockwise >= 0) || (d <= 0 && isClockwise < 0)) 
            {
                // MARK IT AS VISIBLE
                vertices[it].v = 1;
                // ADD IT TO THE VISIBLE BST
                vertexSetVis.insert(vertices[it]);
                // THE NEWEST VISIBLE FACE IS THIS ONE
                fv = vertices[it];
            }
            // === CASE 3 === //
            // ELSE, WE DON'T SEE IT
            else {
                // MARK IT AS NOT VISIBLE
                vertices[it].v = 0;
                // ADD IT TO THE INVISIBLE BST
                vertexSetInv.insert(vertices[it]);
            }
        }
        // ====== SEGMENT END ====== //
        else {
            // ERRASE THE v2 FROM THE TREES
            vertexSetAng.remove(vertices[it].v2);
            if (vertices[it].v2.v == 0) vertexSetInv.remove(vertices[it].v2);
            if (vertices[it].v2.v == 1) vertexSetVis.remove(vertices[it].v2);

            // === CASE 1 === //
            // ERRASE A VISIBLE VERTEX
            if ((d >= 0 && isClockwise >= 0) || (d <= 0 && isClockwise < 0)) {
                // MARK IT AS VISIBLE
                vertices[it].v = 1;
                // IF IT'S VISIBLE, THIS MEANS THAT THE FV IS ON ITS PAIR
                // NOW WE HAVE TO UPDATE THE FV AND THE VISIBLE AND INVISIBLE FACES:
                /**
                 * IF STILL VISIBLE VERTEXES, THE GREATER ANGULARLY WILL BE THE NEW FV
                 * 
                 * IF NOT VISIBLE VERTEXES, NOW THE GREATER ANGULARLY NOT VISIBLE
                 * WILL BE VISIBLE, SINCE NOW IT'S THE ONLY SEGMENT VISIBLE.
                 * 
                 * OR ELSE, THERE ARE NO VERTICES ON THE SETS
                 */
                if (vertexSetVis.getSize() >= 1) {
                    if (isClockwise >= 0) fv = vertexSetVis.max();
                    else fv = vertexSetVis.min();
                }
                else if (vertexSetInv.getSize() >= 1) {
                    if (isClockwise >= 0) fv = vertexSetInv.min();
                    else fv = vertexSetInv.max();
                    // UPDATE VISIBILITY OF THE VERTEX
                    fv.v = 1;
                    // UPDATE VERTEXES SETS 
                    vertexSetInv.remove(fv);
                    vertexSetVis.insert(fv);
                }
                else fv = null;

            }
            // === CASE 2 === // 
            // ERRASE A INVISIBLE VERTEX
            // IN THIS CASE WE DO NOTHING ELSE, IT DOES NOT AFFECT IN OUT ALGORITHM

        }

        if (vertexSetAng.length == 0) fv = null;

        vertices[it].t += 1;
        it = iterate(it, vertices, isClockwise, 1);

        /*
        console.log("===== SET 1 TOTAL =====")
        vertexSetAng.print();
        console.log("===== SET 2 INVISIBLE =====")
        vertexSetInv.print();
        console.log("===== SET 3 VISIBLE =====")
        vertexSetVis.print();
        */

    }

    return vertices;
}