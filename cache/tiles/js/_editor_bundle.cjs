(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __decorateClass = (decorators, target, key, kind) => {
    var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
    for (var i2 = decorators.length - 1, decorator; i2 >= 0; i2--)
      if (decorator = decorators[i2])
        result = (kind ? decorator(target, key, result) : decorator(result)) || result;
    if (kind && result)
      __defProp(target, key, result);
    return result;
  };
  var __publicField = (obj, key, value) => {
    __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
    return value;
  };
  var __accessCheck = (obj, member, msg) => {
    if (!member.has(obj))
      throw TypeError("Cannot " + msg);
  };
  var __privateGet = (obj, member, getter) => {
    __accessCheck(obj, member, "read from private field");
    return getter ? getter.call(obj) : member.get(obj);
  };
  var __privateAdd = (obj, member, value) => {
    if (member.has(obj))
      throw TypeError("Cannot add the same private member more than once");
    member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
  };
  var __privateSet = (obj, member, value, setter) => {
    __accessCheck(obj, member, "write to private field");
    setter ? setter.call(obj, value) : member.set(obj, value);
    return value;
  };
  var __privateMethod = (obj, member, method) => {
    __accessCheck(obj, member, "access private method");
    return method;
  };

  // node_modules/earcut/src/earcut.js
  var require_earcut = __commonJS({
    "node_modules/earcut/src/earcut.js"(exports, module) {
      "use strict";
      module.exports = earcut2;
      module.exports.default = earcut2;
      function earcut2(data, holeIndices, dim) {
        dim = dim || 2;
        var hasHoles = holeIndices && holeIndices.length, outerLen = hasHoles ? holeIndices[0] * dim : data.length, outerNode = linkedList(data, 0, outerLen, dim, true), triangles = [];
        if (!outerNode || outerNode.next === outerNode.prev)
          return triangles;
        var minX, minY, maxX, maxY, x2, y2, invSize;
        if (hasHoles)
          outerNode = eliminateHoles(data, holeIndices, outerNode, dim);
        if (data.length > 80 * dim) {
          minX = maxX = data[0];
          minY = maxY = data[1];
          for (var i2 = dim; i2 < outerLen; i2 += dim) {
            x2 = data[i2];
            y2 = data[i2 + 1];
            if (x2 < minX)
              minX = x2;
            if (y2 < minY)
              minY = y2;
            if (x2 > maxX)
              maxX = x2;
            if (y2 > maxY)
              maxY = y2;
          }
          invSize = Math.max(maxX - minX, maxY - minY);
          invSize = invSize !== 0 ? 32767 / invSize : 0;
        }
        earcutLinked(outerNode, triangles, dim, minX, minY, invSize, 0);
        return triangles;
      }
      function linkedList(data, start, end, dim, clockwise) {
        var i2, last;
        if (clockwise === signedArea(data, start, end, dim) > 0) {
          for (i2 = start; i2 < end; i2 += dim)
            last = insertNode(i2, data[i2], data[i2 + 1], last);
        } else {
          for (i2 = end - dim; i2 >= start; i2 -= dim)
            last = insertNode(i2, data[i2], data[i2 + 1], last);
        }
        if (last && equals6(last, last.next)) {
          removeNode(last);
          last = last.next;
        }
        return last;
      }
      function filterPoints(start, end) {
        if (!start)
          return start;
        if (!end)
          end = start;
        var p2 = start, again;
        do {
          again = false;
          if (!p2.steiner && (equals6(p2, p2.next) || area(p2.prev, p2, p2.next) === 0)) {
            removeNode(p2);
            p2 = end = p2.prev;
            if (p2 === p2.next)
              break;
            again = true;
          } else {
            p2 = p2.next;
          }
        } while (again || p2 !== end);
        return end;
      }
      function earcutLinked(ear, triangles, dim, minX, minY, invSize, pass) {
        if (!ear)
          return;
        if (!pass && invSize)
          indexCurve(ear, minX, minY, invSize);
        var stop = ear, prev, next;
        while (ear.prev !== ear.next) {
          prev = ear.prev;
          next = ear.next;
          if (invSize ? isEarHashed(ear, minX, minY, invSize) : isEar(ear)) {
            triangles.push(prev.i / dim | 0);
            triangles.push(ear.i / dim | 0);
            triangles.push(next.i / dim | 0);
            removeNode(ear);
            ear = next.next;
            stop = next.next;
            continue;
          }
          ear = next;
          if (ear === stop) {
            if (!pass) {
              earcutLinked(filterPoints(ear), triangles, dim, minX, minY, invSize, 1);
            } else if (pass === 1) {
              ear = cureLocalIntersections(filterPoints(ear), triangles, dim);
              earcutLinked(ear, triangles, dim, minX, minY, invSize, 2);
            } else if (pass === 2) {
              splitEarcut(ear, triangles, dim, minX, minY, invSize);
            }
            break;
          }
        }
      }
      function isEar(ear) {
        var a2 = ear.prev, b2 = ear, c2 = ear.next;
        if (area(a2, b2, c2) >= 0)
          return false;
        var ax = a2.x, bx = b2.x, cx = c2.x, ay = a2.y, by = b2.y, cy = c2.y;
        var x0 = ax < bx ? ax < cx ? ax : cx : bx < cx ? bx : cx, y0 = ay < by ? ay < cy ? ay : cy : by < cy ? by : cy, x1 = ax > bx ? ax > cx ? ax : cx : bx > cx ? bx : cx, y1 = ay > by ? ay > cy ? ay : cy : by > cy ? by : cy;
        var p2 = c2.next;
        while (p2 !== a2) {
          if (p2.x >= x0 && p2.x <= x1 && p2.y >= y0 && p2.y <= y1 && pointInTriangle(ax, ay, bx, by, cx, cy, p2.x, p2.y) && area(p2.prev, p2, p2.next) >= 0)
            return false;
          p2 = p2.next;
        }
        return true;
      }
      function isEarHashed(ear, minX, minY, invSize) {
        var a2 = ear.prev, b2 = ear, c2 = ear.next;
        if (area(a2, b2, c2) >= 0)
          return false;
        var ax = a2.x, bx = b2.x, cx = c2.x, ay = a2.y, by = b2.y, cy = c2.y;
        var x0 = ax < bx ? ax < cx ? ax : cx : bx < cx ? bx : cx, y0 = ay < by ? ay < cy ? ay : cy : by < cy ? by : cy, x1 = ax > bx ? ax > cx ? ax : cx : bx > cx ? bx : cx, y1 = ay > by ? ay > cy ? ay : cy : by > cy ? by : cy;
        var minZ = zOrder(x0, y0, minX, minY, invSize), maxZ = zOrder(x1, y1, minX, minY, invSize);
        var p2 = ear.prevZ, n = ear.nextZ;
        while (p2 && p2.z >= minZ && n && n.z <= maxZ) {
          if (p2.x >= x0 && p2.x <= x1 && p2.y >= y0 && p2.y <= y1 && p2 !== a2 && p2 !== c2 && pointInTriangle(ax, ay, bx, by, cx, cy, p2.x, p2.y) && area(p2.prev, p2, p2.next) >= 0)
            return false;
          p2 = p2.prevZ;
          if (n.x >= x0 && n.x <= x1 && n.y >= y0 && n.y <= y1 && n !== a2 && n !== c2 && pointInTriangle(ax, ay, bx, by, cx, cy, n.x, n.y) && area(n.prev, n, n.next) >= 0)
            return false;
          n = n.nextZ;
        }
        while (p2 && p2.z >= minZ) {
          if (p2.x >= x0 && p2.x <= x1 && p2.y >= y0 && p2.y <= y1 && p2 !== a2 && p2 !== c2 && pointInTriangle(ax, ay, bx, by, cx, cy, p2.x, p2.y) && area(p2.prev, p2, p2.next) >= 0)
            return false;
          p2 = p2.prevZ;
        }
        while (n && n.z <= maxZ) {
          if (n.x >= x0 && n.x <= x1 && n.y >= y0 && n.y <= y1 && n !== a2 && n !== c2 && pointInTriangle(ax, ay, bx, by, cx, cy, n.x, n.y) && area(n.prev, n, n.next) >= 0)
            return false;
          n = n.nextZ;
        }
        return true;
      }
      function cureLocalIntersections(start, triangles, dim) {
        var p2 = start;
        do {
          var a2 = p2.prev, b2 = p2.next.next;
          if (!equals6(a2, b2) && intersects(a2, p2, p2.next, b2) && locallyInside(a2, b2) && locallyInside(b2, a2)) {
            triangles.push(a2.i / dim | 0);
            triangles.push(p2.i / dim | 0);
            triangles.push(b2.i / dim | 0);
            removeNode(p2);
            removeNode(p2.next);
            p2 = start = b2;
          }
          p2 = p2.next;
        } while (p2 !== start);
        return filterPoints(p2);
      }
      function splitEarcut(start, triangles, dim, minX, minY, invSize) {
        var a2 = start;
        do {
          var b2 = a2.next.next;
          while (b2 !== a2.prev) {
            if (a2.i !== b2.i && isValidDiagonal(a2, b2)) {
              var c2 = splitPolygon(a2, b2);
              a2 = filterPoints(a2, a2.next);
              c2 = filterPoints(c2, c2.next);
              earcutLinked(a2, triangles, dim, minX, minY, invSize, 0);
              earcutLinked(c2, triangles, dim, minX, minY, invSize, 0);
              return;
            }
            b2 = b2.next;
          }
          a2 = a2.next;
        } while (a2 !== start);
      }
      function eliminateHoles(data, holeIndices, outerNode, dim) {
        var queue = [], i2, len5, start, end, list;
        for (i2 = 0, len5 = holeIndices.length; i2 < len5; i2++) {
          start = holeIndices[i2] * dim;
          end = i2 < len5 - 1 ? holeIndices[i2 + 1] * dim : data.length;
          list = linkedList(data, start, end, dim, false);
          if (list === list.next)
            list.steiner = true;
          queue.push(getLeftmost(list));
        }
        queue.sort(compareX);
        for (i2 = 0; i2 < queue.length; i2++) {
          outerNode = eliminateHole(queue[i2], outerNode);
        }
        return outerNode;
      }
      function compareX(a2, b2) {
        return a2.x - b2.x;
      }
      function eliminateHole(hole, outerNode) {
        var bridge = findHoleBridge(hole, outerNode);
        if (!bridge) {
          return outerNode;
        }
        var bridgeReverse = splitPolygon(bridge, hole);
        filterPoints(bridgeReverse, bridgeReverse.next);
        return filterPoints(bridge, bridge.next);
      }
      function findHoleBridge(hole, outerNode) {
        var p2 = outerNode, hx = hole.x, hy = hole.y, qx = -Infinity, m2;
        do {
          if (hy <= p2.y && hy >= p2.next.y && p2.next.y !== p2.y) {
            var x2 = p2.x + (hy - p2.y) * (p2.next.x - p2.x) / (p2.next.y - p2.y);
            if (x2 <= hx && x2 > qx) {
              qx = x2;
              m2 = p2.x < p2.next.x ? p2 : p2.next;
              if (x2 === hx)
                return m2;
            }
          }
          p2 = p2.next;
        } while (p2 !== outerNode);
        if (!m2)
          return null;
        var stop = m2, mx = m2.x, my = m2.y, tanMin = Infinity, tan;
        p2 = m2;
        do {
          if (hx >= p2.x && p2.x >= mx && hx !== p2.x && pointInTriangle(hy < my ? hx : qx, hy, mx, my, hy < my ? qx : hx, hy, p2.x, p2.y)) {
            tan = Math.abs(hy - p2.y) / (hx - p2.x);
            if (locallyInside(p2, hole) && (tan < tanMin || tan === tanMin && (p2.x > m2.x || p2.x === m2.x && sectorContainsSector(m2, p2)))) {
              m2 = p2;
              tanMin = tan;
            }
          }
          p2 = p2.next;
        } while (p2 !== stop);
        return m2;
      }
      function sectorContainsSector(m2, p2) {
        return area(m2.prev, m2, p2.prev) < 0 && area(p2.next, m2, m2.next) < 0;
      }
      function indexCurve(start, minX, minY, invSize) {
        var p2 = start;
        do {
          if (p2.z === 0)
            p2.z = zOrder(p2.x, p2.y, minX, minY, invSize);
          p2.prevZ = p2.prev;
          p2.nextZ = p2.next;
          p2 = p2.next;
        } while (p2 !== start);
        p2.prevZ.nextZ = null;
        p2.prevZ = null;
        sortLinked(p2);
      }
      function sortLinked(list) {
        var i2, p2, q, e2, tail, numMerges, pSize, qSize, inSize = 1;
        do {
          p2 = list;
          list = null;
          tail = null;
          numMerges = 0;
          while (p2) {
            numMerges++;
            q = p2;
            pSize = 0;
            for (i2 = 0; i2 < inSize; i2++) {
              pSize++;
              q = q.nextZ;
              if (!q)
                break;
            }
            qSize = inSize;
            while (pSize > 0 || qSize > 0 && q) {
              if (pSize !== 0 && (qSize === 0 || !q || p2.z <= q.z)) {
                e2 = p2;
                p2 = p2.nextZ;
                pSize--;
              } else {
                e2 = q;
                q = q.nextZ;
                qSize--;
              }
              if (tail)
                tail.nextZ = e2;
              else
                list = e2;
              e2.prevZ = tail;
              tail = e2;
            }
            p2 = q;
          }
          tail.nextZ = null;
          inSize *= 2;
        } while (numMerges > 1);
        return list;
      }
      function zOrder(x2, y2, minX, minY, invSize) {
        x2 = (x2 - minX) * invSize | 0;
        y2 = (y2 - minY) * invSize | 0;
        x2 = (x2 | x2 << 8) & 16711935;
        x2 = (x2 | x2 << 4) & 252645135;
        x2 = (x2 | x2 << 2) & 858993459;
        x2 = (x2 | x2 << 1) & 1431655765;
        y2 = (y2 | y2 << 8) & 16711935;
        y2 = (y2 | y2 << 4) & 252645135;
        y2 = (y2 | y2 << 2) & 858993459;
        y2 = (y2 | y2 << 1) & 1431655765;
        return x2 | y2 << 1;
      }
      function getLeftmost(start) {
        var p2 = start, leftmost = start;
        do {
          if (p2.x < leftmost.x || p2.x === leftmost.x && p2.y < leftmost.y)
            leftmost = p2;
          p2 = p2.next;
        } while (p2 !== start);
        return leftmost;
      }
      function pointInTriangle(ax, ay, bx, by, cx, cy, px, py) {
        return (cx - px) * (ay - py) >= (ax - px) * (cy - py) && (ax - px) * (by - py) >= (bx - px) * (ay - py) && (bx - px) * (cy - py) >= (cx - px) * (by - py);
      }
      function isValidDiagonal(a2, b2) {
        return a2.next.i !== b2.i && a2.prev.i !== b2.i && !intersectsPolygon(a2, b2) && // dones't intersect other edges
        (locallyInside(a2, b2) && locallyInside(b2, a2) && middleInside(a2, b2) && // locally visible
        (area(a2.prev, a2, b2.prev) || area(a2, b2.prev, b2)) || // does not create opposite-facing sectors
        equals6(a2, b2) && area(a2.prev, a2, a2.next) > 0 && area(b2.prev, b2, b2.next) > 0);
      }
      function area(p2, q, r2) {
        return (q.y - p2.y) * (r2.x - q.x) - (q.x - p2.x) * (r2.y - q.y);
      }
      function equals6(p1, p2) {
        return p1.x === p2.x && p1.y === p2.y;
      }
      function intersects(p1, q1, p2, q2) {
        var o1 = sign(area(p1, q1, p2));
        var o2 = sign(area(p1, q1, q2));
        var o3 = sign(area(p2, q2, p1));
        var o4 = sign(area(p2, q2, q1));
        if (o1 !== o2 && o3 !== o4)
          return true;
        if (o1 === 0 && onSegment(p1, p2, q1))
          return true;
        if (o2 === 0 && onSegment(p1, q2, q1))
          return true;
        if (o3 === 0 && onSegment(p2, p1, q2))
          return true;
        if (o4 === 0 && onSegment(p2, q1, q2))
          return true;
        return false;
      }
      function onSegment(p2, q, r2) {
        return q.x <= Math.max(p2.x, r2.x) && q.x >= Math.min(p2.x, r2.x) && q.y <= Math.max(p2.y, r2.y) && q.y >= Math.min(p2.y, r2.y);
      }
      function sign(num) {
        return num > 0 ? 1 : num < 0 ? -1 : 0;
      }
      function intersectsPolygon(a2, b2) {
        var p2 = a2;
        do {
          if (p2.i !== a2.i && p2.next.i !== a2.i && p2.i !== b2.i && p2.next.i !== b2.i && intersects(p2, p2.next, a2, b2))
            return true;
          p2 = p2.next;
        } while (p2 !== a2);
        return false;
      }
      function locallyInside(a2, b2) {
        return area(a2.prev, a2, a2.next) < 0 ? area(a2, b2, a2.next) >= 0 && area(a2, a2.prev, b2) >= 0 : area(a2, b2, a2.prev) < 0 || area(a2, a2.next, b2) < 0;
      }
      function middleInside(a2, b2) {
        var p2 = a2, inside = false, px = (a2.x + b2.x) / 2, py = (a2.y + b2.y) / 2;
        do {
          if (p2.y > py !== p2.next.y > py && p2.next.y !== p2.y && px < (p2.next.x - p2.x) * (py - p2.y) / (p2.next.y - p2.y) + p2.x)
            inside = !inside;
          p2 = p2.next;
        } while (p2 !== a2);
        return inside;
      }
      function splitPolygon(a2, b2) {
        var a22 = new Node(a2.i, a2.x, a2.y), b22 = new Node(b2.i, b2.x, b2.y), an = a2.next, bp = b2.prev;
        a2.next = b2;
        b2.prev = a2;
        a22.next = an;
        an.prev = a22;
        b22.next = a22;
        a22.prev = b22;
        bp.next = b22;
        b22.prev = bp;
        return b22;
      }
      function insertNode(i2, x2, y2, last) {
        var p2 = new Node(i2, x2, y2);
        if (!last) {
          p2.prev = p2;
          p2.next = p2;
        } else {
          p2.next = last.next;
          p2.prev = last;
          last.next.prev = p2;
          last.next = p2;
        }
        return p2;
      }
      function removeNode(p2) {
        p2.next.prev = p2.prev;
        p2.prev.next = p2.next;
        if (p2.prevZ)
          p2.prevZ.nextZ = p2.nextZ;
        if (p2.nextZ)
          p2.nextZ.prevZ = p2.prevZ;
      }
      function Node(i2, x2, y2) {
        this.i = i2;
        this.x = x2;
        this.y = y2;
        this.prev = null;
        this.next = null;
        this.z = 0;
        this.prevZ = null;
        this.nextZ = null;
        this.steiner = false;
      }
      earcut2.deviation = function(data, holeIndices, dim, triangles) {
        var hasHoles = holeIndices && holeIndices.length;
        var outerLen = hasHoles ? holeIndices[0] * dim : data.length;
        var polygonArea = Math.abs(signedArea(data, 0, outerLen, dim));
        if (hasHoles) {
          for (var i2 = 0, len5 = holeIndices.length; i2 < len5; i2++) {
            var start = holeIndices[i2] * dim;
            var end = i2 < len5 - 1 ? holeIndices[i2 + 1] * dim : data.length;
            polygonArea -= Math.abs(signedArea(data, start, end, dim));
          }
        }
        var trianglesArea = 0;
        for (i2 = 0; i2 < triangles.length; i2 += 3) {
          var a2 = triangles[i2] * dim;
          var b2 = triangles[i2 + 1] * dim;
          var c2 = triangles[i2 + 2] * dim;
          trianglesArea += Math.abs(
            (data[a2] - data[c2]) * (data[b2 + 1] - data[a2 + 1]) - (data[a2] - data[b2]) * (data[c2 + 1] - data[a2 + 1])
          );
        }
        return polygonArea === 0 && trianglesArea === 0 ? 0 : Math.abs((trianglesArea - polygonArea) / polygonArea);
      };
      function signedArea(data, start, end, dim) {
        var sum = 0;
        for (var i2 = start, j2 = end - dim; i2 < end; i2 += dim) {
          sum += (data[j2] - data[i2]) * (data[i2 + 1] + data[j2 + 1]);
          j2 = i2;
        }
        return sum;
      }
      earcut2.flatten = function(data) {
        var dim = data[0][0].length, result = { vertices: [], holes: [], dimensions: dim }, holeIndex = 0;
        for (var i2 = 0; i2 < data.length; i2++) {
          for (var j2 = 0; j2 < data[i2].length; j2++) {
            for (var d2 = 0; d2 < dim; d2++)
              result.vertices.push(data[i2][j2][d2]);
          }
          if (i2 > 0) {
            holeIndex += data[i2 - 1].length;
            result.holes.push(holeIndex);
          }
        }
        return result;
      };
    }
  });

  // node_modules/@sorskoot/wonderland-components/dist/index.js
  var dist_exports = {};
  __export(dist_exports, {
    Assert: () => Assert,
    AxisNegZ: () => AxisNegZ,
    AxisX: () => AxisX,
    AxisY: () => AxisY,
    AxisZ: () => AxisZ,
    Coroutine: () => Coroutine,
    CoroutineManager: () => CoroutineManager,
    DieAfterTime: () => DieAfterTime,
    Easing: () => Easing,
    FadeCancelledError: () => FadeCancelledError,
    FadeToBlack: () => FadeToBlack,
    Flipbook: () => Flipbook,
    InputManager: () => InputManager,
    KeyEventType: () => KeyEventType,
    KeyType: () => KeyType,
    KeyboardController: () => KeyboardController,
    MaterialPool: () => MaterialPool,
    Mathf: () => Mathf,
    Mathfx: () => Mathfx,
    MeshUtils: () => MeshUtils,
    Noise: () => Noise,
    NotifyPropertyChanged: () => NotifyPropertyChanged,
    ObjectCache: () => ObjectCache,
    Observable: () => Observable,
    OfflineHelper: () => OfflineHelper,
    PrefabsBase: () => PrefabsBase,
    Queue: () => Queue,
    RNG: () => RNG,
    STOP_PROPAGATION: () => STOP_PROPAGATION,
    SelfDestruct: () => SelfDestruct,
    ServiceLocator: () => ServiceLocator,
    ShootBase: () => ShootBase,
    Signal: () => Signal,
    SimpleAnimationBase: () => SimpleAnimationBase,
    SimpleAnimationLerpType: () => SimpleAnimationLerpType,
    SimpleAnimationStyle: () => SimpleAnimationStyle,
    SnapRotate: () => SnapRotate,
    SnowParticles: () => SnowParticles,
    SorskootLogger: () => SorskootLogger,
    StartStopAnimationOnActivate: () => StartStopAnimationOnActivate,
    Tags: () => Tags,
    TeleportController: () => TeleportController,
    TimerController: () => TimerController,
    TweenPositionAnimation: () => TweenPositionAnimation,
    TweenRotationAnimation: () => TweenRotationAnimation,
    TweenScaleAnimation: () => TweenScaleAnimation,
    UniqueStack: () => UniqueStack,
    Vec3One: () => Vec3One,
    Vec3Zero: () => Vec3Zero,
    clamp: () => clamp,
    cloneObject: () => cloneObject,
    flagBitIsSet: () => flagBitIsSet,
    formatNumber: () => formatNumber,
    hapticFeedback: () => hapticFeedback,
    isMobile: () => isMobile,
    lerp: () => lerp6,
    lerpArr: () => lerpArr,
    lerpVec3: () => lerpVec3,
    loadRemoteData: () => loadRemoteData,
    moveFirstToLast: () => moveFirstToLast,
    moveLastToFirst: () => moveLastToFirst,
    rng: () => rng,
    rngWithWeight: () => rngWithWeight,
    sendMessage: () => sendMessage,
    timeSinceEpoch: () => timeSinceEpoch,
    vibrateDevice: () => vibrateDevice,
    waitForCondition: () => waitForCondition,
    waitForPromise: () => waitForPromise,
    waitForSeconds: () => waitForSeconds,
    wlUtils: () => wlUtils
  });

  // node_modules/@wonderlandengine/api/dist/index.js
  var __defProp2 = Object.defineProperty;
  var __getOwnPropDesc2 = Object.getOwnPropertyDescriptor;
  var __decorateClass2 = (decorators, target, key, kind) => {
    for (var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc2(target, key) : target, i2 = decorators.length - 1, decorator; i2 >= 0; i2--)
      (decorator = decorators[i2]) && (result = (kind ? decorator(target, key, result) : decorator(result)) || result);
    return kind && result && __defProp2(target, key, result), result;
  };
  var Type = ((Type2) => (Type2[Type2.Native = 0] = "Native", Type2[Type2.Bool = 1] = "Bool", Type2[Type2.Int = 2] = "Int", Type2[Type2.Float = 3] = "Float", Type2[Type2.String = 4] = "String", Type2[Type2.Enum = 5] = "Enum", Type2[Type2.Object = 6] = "Object", Type2[Type2.Mesh = 7] = "Mesh", Type2[Type2.Texture = 8] = "Texture", Type2[Type2.Material = 9] = "Material", Type2[Type2.Animation = 10] = "Animation", Type2[Type2.Skin = 11] = "Skin", Type2[Type2.Color = 12] = "Color", Type2[Type2.Vector2 = 13] = "Vector2", Type2[Type2.Vector3 = 14] = "Vector3", Type2[Type2.Vector4 = 15] = "Vector4", Type2[Type2.Array = 16] = "Array", Type2[Type2.Record = 17] = "Record", Type2[Type2.ParticleEffect = 18] = "ParticleEffect", Type2[Type2.AudioClip = 19] = "AudioClip", Type2[Type2.Count = 20] = "Count", Type2))(Type || {});
  var DefaultPropertyCloner = class {
    clone(type, value) {
      switch (type) {
        case 12:
        case 13:
        case 14:
        case 15:
        case 16:
          return value.slice();
        case 17: {
          if (!value || !value.constructor)
            return value;
          let RecordClass = value.constructor, result = new RecordClass();
          for (let key in RecordClass.Properties) {
            let prop = RecordClass.Properties[key];
            result[key] = this.clone(prop.type, value[key]);
          }
          return result;
        }
        default:
          return value;
      }
    }
  };
  var defaultPropertyCloner = new DefaultPropertyCloner();
  var Property = { bool(defaultValue = false) {
    return { type: 1, default: defaultValue };
  }, int(defaultValue = 0) {
    return { type: 2, default: defaultValue };
  }, float(defaultValue = 0) {
    return { type: 3, default: defaultValue };
  }, string(defaultValue = "") {
    return { type: 4, default: defaultValue };
  }, enum(values, defaultValue) {
    return { type: 5, values, default: defaultValue };
  }, object(opts) {
    return { type: 6, default: null, required: opts?.required ?? false };
  }, mesh(opts) {
    return { type: 7, default: null, required: opts?.required ?? false };
  }, texture(opts) {
    return { type: 8, default: null, required: opts?.required ?? false };
  }, material(opts) {
    return { type: 9, default: null, required: opts?.required ?? false };
  }, animation(opts) {
    return { type: 10, default: null, required: opts?.required ?? false };
  }, skin(opts) {
    return { type: 11, default: null, required: opts?.required ?? false };
  }, particleEffect(opts) {
    return { type: 18, default: null, required: opts?.required ?? false };
  }, audioClip(opts) {
    return { type: 19, default: null, required: opts?.required ?? false };
  }, color(r2 = 0, g2 = 0, b2 = 0, a2 = 1) {
    return { type: 12, default: new Float32Array([r2, g2, b2, a2]) };
  }, vector2(x2 = 0, y2 = 0) {
    return { type: 13, default: new Float32Array([x2, y2]) };
  }, vector3(x2 = 0, y2 = 0, z = 0) {
    return { type: 14, default: new Float32Array([x2, y2, z]) };
  }, vector4(x2 = 0, y2 = 0, z = 0, w2 = 0) {
    return { type: 15, default: new Float32Array([x2, y2, z, w2]) };
  }, record(definition) {
    return { type: 17, record: definition, default: definition ? new definition() : void 0 };
  }, array(element) {
    return { type: 16, element, default: [] };
  } };
  function propertyDecorator(data) {
    return function(target, propertyKey) {
      let ctor = target.constructor;
      ctor.Properties = ctor.hasOwnProperty("Properties") ? ctor.Properties : {}, ctor.Properties[propertyKey] = data;
    };
  }
  function enumerable() {
    return function(_2, __, descriptor) {
      descriptor.enumerable = true;
    };
  }
  function nativeProperty() {
    return function(target, propertyKey, descriptor) {
      enumerable()(target, propertyKey, descriptor), propertyDecorator({ type: 0 })(target, propertyKey);
    };
  }
  var property = {};
  for (let name in Property)
    property[name] = (...args) => {
      let functor = Property[name];
      return propertyDecorator(functor(...args));
    };
  function isNumber(value) {
    return value == null ? false : typeof value == "number" || value.constructor === Number;
  }
  var Emitter = class {
    _listeners = [];
    _notifying = false;
    _transactions = [];
    add(listener, opts = {}) {
      let { once = false, id = void 0 } = opts, data = { id, once, callback: listener };
      return this._notifying ? (this._transactions.push({ type: 1, data }), this) : (this._listeners.push(data), this);
    }
    push(...listeners) {
      for (let cb of listeners)
        this.add(cb);
      return this;
    }
    once(listener) {
      return this.add(listener, { once: true });
    }
    remove(listener) {
      if (this._notifying)
        return this._transactions.push({ type: 2, data: listener }), this;
      let listeners = this._listeners;
      for (let i2 = 0; i2 < listeners.length; ++i2) {
        let target = listeners[i2];
        (target.callback === listener || target.id === listener) && listeners.splice(i2--, 1);
      }
      return this;
    }
    has(listener) {
      let listeners = this._listeners;
      for (let i2 = 0; i2 < listeners.length; ++i2) {
        let target = listeners[i2];
        if (target.callback === listener || target.id === listener)
          return true;
      }
      return false;
    }
    notify(...data) {
      let listeners = this._listeners;
      this._notifying = true;
      for (let i2 = 0; i2 < listeners.length; ++i2) {
        let listener = listeners[i2];
        listener.once && listeners.splice(i2--, 1);
        try {
          listener.callback(...data);
        } catch (e2) {
          console.error(e2);
        }
      }
      this._notifying = false, this._flushTransactions();
    }
    notifyUnsafe(...data) {
      let listeners = this._listeners;
      for (let i2 = 0; i2 < listeners.length; ++i2) {
        let listener = listeners[i2];
        listener.once && listeners.splice(i2--, 1), listener.callback(...data);
      }
      this._flushTransactions();
    }
    promise() {
      return new Promise((res, _2) => {
        this.once((...args) => {
          args.length > 1 ? res(args) : res(args[0]);
        });
      });
    }
    get listenerCount() {
      return this._listeners.length;
    }
    get isEmpty() {
      return this.listenerCount === 0;
    }
    _flushTransactions() {
      let listeners = this._listeners;
      for (let transaction of this._transactions)
        transaction.type === 1 ? listeners.push(transaction.data) : this.remove(transaction.data);
      this._transactions.length = 0;
    }
  };
  var RetainEmitterUndefined = {};
  var RetainEmitter = class extends Emitter {
    _event = RetainEmitterUndefined;
    _reset;
    add(listener, opts) {
      let immediate = opts?.immediate ?? true;
      return this._event !== RetainEmitterUndefined && immediate && listener(...this._event), super.add(listener, opts), this;
    }
    once(listener, immediate) {
      return this.add(listener, { once: true, immediate });
    }
    notify(...data) {
      this._event = data, super.notify(...data);
    }
    notifyUnsafe(...data) {
      this._event = data, super.notifyUnsafe(...data);
    }
    reset() {
      return this._event = RetainEmitterUndefined, this;
    }
    get data() {
      return this.isDataRetained ? this._event : void 0;
    }
    get isDataRetained() {
      return this._event !== RetainEmitterUndefined;
    }
  };
  var ResourceType = ((ResourceType2) => (ResourceType2[ResourceType2.None = 0] = "None", ResourceType2[ResourceType2.Material = 1] = "Material", ResourceType2[ResourceType2.Mesh = 2] = "Mesh", ResourceType2[ResourceType2.Image = 3] = "Image", ResourceType2[ResourceType2.MorphTarget = 4] = "MorphTarget", ResourceType2[ResourceType2.Font = 5] = "Font", ResourceType2[ResourceType2.ParticleEffect = 6] = "ParticleEffect", ResourceType2[ResourceType2.ProbeVolumeScenario = 7] = "ProbeVolumeScenario", ResourceType2[ResourceType2.AudioClip = 8] = "AudioClip", ResourceType2[ResourceType2.Pipeline = 9] = "Pipeline", ResourceType2[ResourceType2.Count = 10] = "Count", ResourceType2))(ResourceType || {});
  var Resource = class {
    static getResourceType() {
      return null;
    }
    _index = -1;
    _id = -1;
    _engine;
    constructor(engine, index) {
      this._engine = engine, this._index = index, this._id = index;
    }
    get engine() {
      return this._engine;
    }
    get index() {
      return this._index;
    }
    get origin() {
      let type = this.constructor.getResourceType();
      if (type === null)
        return null;
      let index = this.engine.wasm._wl_resource_originScene(type, this._index);
      return index >= 0 ? this.engine._scenes[index] : null;
    }
    equals(other) {
      return other ? this._index === other._index : false;
    }
    get isDestroyed() {
      return this._index <= 0;
    }
  };
  var SceneResource = class _SceneResource {
    static _pack(scene, index) {
      return scene << 22 | index;
    }
    static _unpackSceneIndex(packed) {
      return packed >> 22;
    }
    static _unpackId(packed) {
      return packed & 4194303;
    }
    _index = -1;
    _id = -1;
    _scene;
    constructor(scene, index) {
      this._scene = scene, this._index = index, this._id = _SceneResource._pack(scene._index, index);
    }
    equals(other) {
      return other ? this._id === other._id : false;
    }
    get scene() {
      return this._scene;
    }
    get engine() {
      return this._scene.engine;
    }
    get index() {
      return this._index;
    }
    get isDestroyed() {
      return this._id <= 0;
    }
  };
  function decode(data, tagger = (_2, value) => value, options = {}) {
    let reader = new CBORReader(data);
    reader.tagger = tagger, options.dictionary && (reader.dictionary = options.dictionary);
    let ret = reader.decodeItem();
    if (reader.offset !== data.byteLength)
      throw new Error("CBORError: Remaining bytes");
    return ret;
  }
  var CBORType = ((CBORType2) => (CBORType2[CBORType2.Array = 0] = "Array", CBORType2[CBORType2.Record = 1] = "Record", CBORType2[CBORType2.Constant = 2] = "Constant", CBORType2[CBORType2.Native = 3] = "Native", CBORType2))(CBORType || {});
  function getType(typeInfo) {
    let majorType = typeInfo >> 5, additionalInformation = typeInfo & 31;
    switch (majorType) {
      case 4:
        return 0;
      case 5:
        return 1;
      case 7:
        return 2;
    }
    return 3;
  }
  function isUndefined(type, length6) {
    return type === 2 && length6 === 23;
  }
  var CBORReader = class {
    dataView;
    data;
    offset;
    tagger = (_2, value) => value;
    dictionary = "object";
    constructor(data) {
      this.dataView = new DataView(data.buffer, data.byteOffset, data.byteLength), this.data = data, this.offset = 0;
    }
    readTypeInfo() {
      return this.readUint8();
    }
    readArrayLength(typeInfo) {
      let majorType = typeInfo >> 5, additionalInformation = typeInfo & 31, length6 = this.readLength(additionalInformation);
      if (length6 < 0 && (majorType < 2 || 6 < majorType))
        throw new Error("CBORError: Invalid length");
      return length6;
    }
    readItem(typeInfo, inputLen = null) {
      let majorType = typeInfo >> 5, additionalInformation = typeInfo & 31, i2;
      if (majorType === 7)
        switch (additionalInformation) {
          case 25:
            return this.readFloat16();
          case 26:
            return this.readFloat32();
          case 27:
            return this.readFloat64();
        }
      let length6 = inputLen === null ? this.readLength(additionalInformation) : inputLen;
      if (length6 < 0 && (majorType < 2 || 6 < majorType))
        throw new Error("CBORError: Invalid length");
      switch (majorType) {
        case 0:
          return length6;
        case 1:
          return typeof length6 == "number" ? -1 - length6 : -1n - length6;
        case 2: {
          if (length6 < 0) {
            let elements = [], fullArrayLength = 0;
            for (; (length6 = this.readIndefiniteStringLength(majorType)) >= 0; )
              fullArrayLength += length6, elements.push(this.readArrayBuffer(length6));
            let fullArray = new Uint8Array(fullArrayLength), fullArrayOffset = 0;
            for (i2 = 0; i2 < elements.length; ++i2)
              fullArray.set(elements[i2], fullArrayOffset), fullArrayOffset += elements[i2].length;
            return fullArray;
          }
          return this.readArrayBuffer(length6).slice();
        }
        case 3: {
          let utf16data = [];
          if (length6 < 0)
            for (; (length6 = this.readIndefiniteStringLength(majorType)) >= 0; )
              this.appendUtf16Data(utf16data, length6);
          else
            this.appendUtf16Data(utf16data, length6);
          let string = "", DECODE_CHUNK_SIZE = 8192;
          for (i2 = 0; i2 < utf16data.length; i2 += DECODE_CHUNK_SIZE)
            string += String.fromCharCode.apply(null, utf16data.slice(i2, i2 + DECODE_CHUNK_SIZE));
          return string;
        }
        case 4: {
          let retArray;
          if (length6 < 0)
            for (retArray = []; !this.readBreak(); )
              retArray.push(this.decodeItem());
          else
            for (retArray = new Array(length6), i2 = 0; i2 < length6; ++i2)
              retArray[i2] = this.decodeItem();
          return retArray;
        }
        case 5: {
          if (this.dictionary === "map") {
            let retMap = /* @__PURE__ */ new Map();
            for (i2 = 0; i2 < length6 || length6 < 0 && !this.readBreak(); ++i2) {
              let key = this.decodeItem();
              if (retMap.has(key))
                throw new Error("CBORError: Duplicate key encountered");
              retMap.set(key, this.decodeItem());
            }
            return retMap;
          }
          let retObject = {};
          for (i2 = 0; i2 < length6 || length6 < 0 && !this.readBreak(); ++i2) {
            let key = this.decodeItem();
            if (Object.prototype.hasOwnProperty.call(retObject, key))
              throw new Error("CBORError: Duplicate key encountered");
            retObject[key] = this.decodeItem();
          }
          return retObject;
        }
        case 6: {
          let value = this.decodeItem(), tag = length6;
          if (value instanceof Uint8Array)
            switch (tag) {
              case 2:
              case 3:
                let num = value.reduce((acc, n) => (acc << 8n) + BigInt(n), 0n);
                return tag == 3 && (num = -1n - num), num;
              case 64:
                return value;
              case 72:
                return new Int8Array(value.buffer);
              case 69:
                return new Uint16Array(value.buffer);
              case 77:
                return new Int16Array(value.buffer);
              case 70:
                return new Uint32Array(value.buffer);
              case 78:
                return new Int32Array(value.buffer);
              case 71:
                return new BigUint64Array(value.buffer);
              case 79:
                return new BigInt64Array(value.buffer);
              case 85:
                return new Float32Array(value.buffer);
              case 86:
                return new Float64Array(value.buffer);
            }
          return this.tagger(tag, value);
        }
        case 7:
          switch (length6) {
            case 20:
              return false;
            case 21:
              return true;
            case 22:
              return null;
            case 23:
              return;
            default:
              return length6;
          }
      }
    }
    decodeItem() {
      let initialByte = this.readUint8();
      return this.readItem(initialByte);
    }
    readArrayBuffer(length6) {
      return this.commitRead(length6, this.data.subarray(this.offset, this.offset + length6));
    }
    readFloat16() {
      let POW_2_24 = 5960464477539063e-23, tempArrayBuffer = new ArrayBuffer(4), tempDataView = new DataView(tempArrayBuffer), value = this.readUint16(), sign = value & 32768, exponent = value & 31744, fraction = value & 1023;
      if (exponent === 31744)
        exponent = 261120;
      else if (exponent !== 0)
        exponent += 114688;
      else if (fraction !== 0)
        return (sign ? -1 : 1) * fraction * POW_2_24;
      return tempDataView.setUint32(0, sign << 16 | exponent << 13 | fraction << 13), tempDataView.getFloat32(0);
    }
    readFloat32() {
      return this.commitRead(4, this.dataView.getFloat32(this.offset));
    }
    readFloat64() {
      return this.commitRead(8, this.dataView.getFloat64(this.offset));
    }
    readUint8() {
      return this.commitRead(1, this.data[this.offset]);
    }
    readUint16() {
      return this.commitRead(2, this.dataView.getUint16(this.offset));
    }
    readUint32() {
      return this.commitRead(4, this.dataView.getUint32(this.offset));
    }
    readUint64() {
      return this.commitRead(8, this.dataView.getBigUint64(this.offset));
    }
    readBreak() {
      return this.data[this.offset] !== 255 ? false : (this.offset += 1, true);
    }
    readLength(additionalInformation) {
      if (additionalInformation < 24)
        return additionalInformation;
      if (additionalInformation === 24)
        return this.readUint8();
      if (additionalInformation === 25)
        return this.readUint16();
      if (additionalInformation === 26)
        return this.readUint32();
      if (additionalInformation === 27) {
        let integer = this.readUint64();
        return integer <= Number.MAX_SAFE_INTEGER ? Number(integer) : integer;
      }
      if (additionalInformation === 31)
        return -1;
      throw new Error("CBORError: Invalid length encoding");
    }
    readIndefiniteStringLength(majorType) {
      let initialByte = this.readUint8();
      if (initialByte === 255)
        return -1;
      let length6 = this.readLength(initialByte & 31);
      if (length6 < 0 || initialByte >> 5 !== majorType)
        throw new Error("CBORError: Invalid indefinite length element");
      return Number(length6);
    }
    appendUtf16Data(utf16data, length6) {
      for (let i2 = 0; i2 < length6; ++i2) {
        let value = this.readUint8();
        value & 128 && (value < 224 ? (value = (value & 31) << 6 | this.readUint8() & 63, length6 -= 1) : value < 240 ? (value = (value & 15) << 12 | (this.readUint8() & 63) << 6 | this.readUint8() & 63, length6 -= 2) : (value = (value & 7) << 18 | (this.readUint8() & 63) << 12 | (this.readUint8() & 63) << 6 | this.readUint8() & 63, length6 -= 3)), value < 65536 ? utf16data.push(value) : (value -= 65536, utf16data.push(55296 | value >> 10), utf16data.push(56320 | value & 1023));
      }
    }
    commitRead(length6, value) {
      return this.offset += length6, value;
    }
  };
  function createDestroyedProxy2(type) {
    return new Proxy({}, { get(_2, param) {
      if (param === "isDestroyed")
        return true;
      throw new Error(`Cannot read '${param}' of destroyed ${type}`);
    }, set(_2, param) {
      throw new Error(`Cannot write '${param}' of destroyed ${type}`);
    } });
  }
  var DestroyedComponentInstance = createDestroyedProxy2("component");
  function resetComponentProperties(record) {
    let properties = record.constructor.Properties;
    if (properties)
      for (let name in properties) {
        let property2 = properties[name], cloner = property2.cloner ?? defaultPropertyCloner;
        record[name] = cloner.clone(property2.type, property2.default);
      }
  }
  function setupComponentClass(ctor) {
    inheritProperties(ctor);
    for (let name in ctor.Properties) {
      let prop = ctor.Properties[name], record = null;
      switch (prop.type) {
        case 17:
          record = prop.record;
          break;
        case 16:
          record = prop.element?.record;
          break;
        default:
          break;
      }
      record && !record._propertyOrder && setupComponentClass(record);
    }
    _setupDefaults(ctor), _setPropertyOrder(ctor);
  }
  var ComponentPropertyDecoder = class {
    scene;
    offsets;
    constructor(scene, offsets) {
      this.scene = scene, this.offsets = offsets;
    }
    decode(cbor, component) {
      let ctor = component.constructor;
      ctor._propertyOrder || setupComponentClass(ctor);
      let typeInfo = cbor.readTypeInfo();
      if (ctor === BrokenComponent)
        return cbor.readItem(typeInfo);
      if (getType(typeInfo) !== 0)
        return this._error(`${component} parameters not encoded as an array.`), cbor.readItem(typeInfo);
      let paramNames = ctor._propertyOrder, count = cbor.readArrayLength(typeInfo);
      if (count !== paramNames.length)
        return this._error(`${component} has ${count} parameters encoded, but expected ${paramNames.length}`), cbor.readItem(typeInfo, count);
      for (let j2 = 0; j2 < count; ++j2) {
        let name = paramNames[j2], property2 = ctor.Properties[name];
        component[name] = this.decodeProperty(cbor, name, property2);
      }
    }
    decodeProperty(cbor, name, property2) {
      let typeInfo = cbor.readTypeInfo();
      if (property2.type === 17)
        return this.decodeRecordProperty(cbor, name, property2, typeInfo);
      if (property2.type === 16)
        return this.decodeArrayProperty(cbor, name, property2, typeInfo);
      let value = cbor.readItem(typeInfo);
      if (value === void 0)
        return value = (property2.cloner ?? defaultPropertyCloner).clone(property2.type, property2.default), value;
      typeof value == "number" && (value += this.offsets[property2.type]);
      let engine = this.scene.engine;
      switch (property2.type) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
        case 13:
        case 14:
        case 15:
          return value;
        case 6: {
          let wasm = engine.wasm;
          return value ? this.scene.wrap(wasm._wl_object_id(this.scene._index, value)) : null;
        }
        case 7:
          return engine.meshes.wrap(value);
        case 8:
          return engine.textures.wrap(value);
        case 9:
          return engine.materials.wrap(value);
        case 18:
          return engine.particleEffects.wrap(value);
        case 10:
          return this.scene.animations.wrap(value);
        case 11:
          return this.scene.skins.wrap(value);
        case 12: {
          let max3 = (1 << value.BYTES_PER_ELEMENT * 8) - 1;
          return Float32Array.from(value, (f2, _2) => f2 / max3);
        }
        case 19:
          return engine.audioClips.wrap(value);
      }
    }
    decodeRecordProperty(cbor, name, property2, typeInfo) {
      let cborType = getType(typeInfo);
      if (cborType !== 0 && cborType !== 2)
        return this._error(`Record parameter '${name}' not serialized as an array`), cbor.readItem(typeInfo), null;
      let record = property2.record;
      if (!record)
        return this._error(`Record parameter '${name}' .record is undefined`), cbor.readItem(typeInfo), null;
      record._propertyOrder || setupComponentClass(record);
      let propertyOrder = record._propertyOrder, count = cbor.readArrayLength(typeInfo);
      if (isUndefined(cborType, count))
        return (property2.cloner ?? defaultPropertyCloner).clone(property2.type, property2.default);
      let result = new record();
      if (count !== propertyOrder.length) {
        let propsCount = propertyOrder.length;
        return this._error(`Record parameter ${name} has ${count} sub-parameters encoded, but expected ${propsCount}`), cbor.readItem(typeInfo, count), result;
      }
      let order = record._propertyOrder;
      for (let i2 = 0; i2 < order.length; ++i2) {
        let key = order[i2], prop = record.Properties[key];
        result[key] = this.decodeProperty(cbor, key, prop);
      }
      return result;
    }
    decodeArrayProperty(cbor, name, property2, typeInfo) {
      let log = this.scene.engine.log, cborType = getType(typeInfo);
      if (cborType !== 0 && cborType !== 2)
        return this._error(`Array parameter '${name}' not serialized as an array`), cbor.readItem(typeInfo), [];
      if (!property2.element)
        return this._error(`Array parameter '${name}' .element property is undefined`), cbor.readItem(typeInfo), [];
      let count = cbor.readArrayLength(typeInfo);
      if (isUndefined(cborType, count))
        return [];
      let result = new Array(count);
      for (let i2 = 0; i2 < count; ++i2)
        result[i2] = this.decodeProperty(cbor, name, property2.element);
      return result;
    }
    _error(msg) {
      this.scene.engine.log.error(0, msg);
    }
  };
  var ComponentDefaults = /* @__PURE__ */ new Map();
  for (let generator of Object.values(Property)) {
    let prop = generator(void 0);
    ComponentDefaults.set(prop.type, prop.default);
  }
  function _setupDefaults(ctor) {
    for (let name in ctor.Properties) {
      let p2 = ctor.Properties[name];
      if (p2.type === 5)
        p2.values?.length ? (typeof p2.default != "number" && (p2.default = p2.values.indexOf(p2.default)), (p2.default < 0 || p2.default >= p2.values.length) && (p2.default = 0)) : p2.default = void 0;
      else if ((p2.type === 12 || p2.type === 13 || p2.type === 14 || p2.type === 15) && Array.isArray(p2.default))
        p2.default = Float32Array.from(p2.default);
      else if (p2.type === 17 && p2.record)
        p2.default = new p2.record(), resetComponentProperties(p2.default);
      else if (p2.default === void 0) {
        let cloner = p2.cloner ?? defaultPropertyCloner;
        p2.default = cloner.clone(p2.type, ComponentDefaults.get(p2.type));
      }
      ctor.prototype[name] = p2.default;
    }
  }
  function _setPropertyOrder(ctor) {
    ctor._propertyOrder = ctor.hasOwnProperty("Properties") ? Object.keys(ctor.Properties).sort() : [];
  }
  var DestroyedObjectInstance = createDestroyedProxy2("object");
  var LogTag = ((LogTag2) => (LogTag2[LogTag2.Engine = 0] = "Engine", LogTag2[LogTag2.Scene = 1] = "Scene", LogTag2[LogTag2.Component = 2] = "Component", LogTag2))(LogTag || {});
  var Collider = ((Collider2) => (Collider2[Collider2.Sphere = 0] = "Sphere", Collider2[Collider2.AxisAlignedBox = 1] = "AxisAlignedBox", Collider2[Collider2.Box = 2] = "Box", Collider2))(Collider || {});
  var Alignment = ((Alignment2) => (Alignment2[Alignment2.Left = 0] = "Left", Alignment2[Alignment2.Center = 1] = "Center", Alignment2[Alignment2.Right = 2] = "Right", Alignment2))(Alignment || {});
  var VerticalAlignment = ((VerticalAlignment2) => (VerticalAlignment2[VerticalAlignment2.Line = 0] = "Line", VerticalAlignment2[VerticalAlignment2.Middle = 1] = "Middle", VerticalAlignment2[VerticalAlignment2.Top = 2] = "Top", VerticalAlignment2[VerticalAlignment2.Bottom = 3] = "Bottom", VerticalAlignment2))(VerticalAlignment || {});
  var TextEffect = ((TextEffect2) => (TextEffect2[TextEffect2.None = 0] = "None", TextEffect2[TextEffect2.Outline = 1] = "Outline", TextEffect2[TextEffect2.Shadow = 2] = "Shadow", TextEffect2))(TextEffect || {});
  var TextWrapMode = ((TextWrapMode2) => (TextWrapMode2[TextWrapMode2.None = 0] = "None", TextWrapMode2[TextWrapMode2.Soft = 1] = "Soft", TextWrapMode2[TextWrapMode2.Hard = 2] = "Hard", TextWrapMode2[TextWrapMode2.Clip = 3] = "Clip", TextWrapMode2))(TextWrapMode || {});
  var InputType = ((InputType3) => (InputType3[InputType3.Head = 0] = "Head", InputType3[InputType3.EyeLeft = 1] = "EyeLeft", InputType3[InputType3.EyeRight = 2] = "EyeRight", InputType3[InputType3.ControllerLeft = 3] = "ControllerLeft", InputType3[InputType3.ControllerRight = 4] = "ControllerRight", InputType3[InputType3.RayLeft = 5] = "RayLeft", InputType3[InputType3.RayRight = 6] = "RayRight", InputType3))(InputType || {});
  var ProjectionType = ((ProjectionType2) => (ProjectionType2[ProjectionType2.Perspective = 0] = "Perspective", ProjectionType2[ProjectionType2.Orthographic = 1] = "Orthographic", ProjectionType2))(ProjectionType || {});
  var LightType = ((LightType2) => (LightType2[LightType2.Point = 0] = "Point", LightType2[LightType2.Spot = 1] = "Spot", LightType2[LightType2.Sun = 2] = "Sun", LightType2))(LightType || {});
  var AnimationState = ((AnimationState2) => (AnimationState2[AnimationState2.Playing = 0] = "Playing", AnimationState2[AnimationState2.Paused = 1] = "Paused", AnimationState2[AnimationState2.Stopped = 2] = "Stopped", AnimationState2))(AnimationState || {});
  var RootMotionMode = ((RootMotionMode2) => (RootMotionMode2[RootMotionMode2.None = 0] = "None", RootMotionMode2[RootMotionMode2.ApplyToOwner = 1] = "ApplyToOwner", RootMotionMode2[RootMotionMode2.Script = 2] = "Script", RootMotionMode2))(RootMotionMode || {});
  var ForceMode = ((ForceMode2) => (ForceMode2[ForceMode2.Force = 0] = "Force", ForceMode2[ForceMode2.Impulse = 1] = "Impulse", ForceMode2[ForceMode2.VelocityChange = 2] = "VelocityChange", ForceMode2[ForceMode2.Acceleration = 3] = "Acceleration", ForceMode2))(ForceMode || {});
  var CollisionEventType = ((CollisionEventType2) => (CollisionEventType2[CollisionEventType2.Touch = 0] = "Touch", CollisionEventType2[CollisionEventType2.TouchLost = 1] = "TouchLost", CollisionEventType2[CollisionEventType2.TriggerTouch = 2] = "TriggerTouch", CollisionEventType2[CollisionEventType2.TriggerTouchLost = 3] = "TriggerTouchLost", CollisionEventType2))(CollisionEventType || {});
  var Shape = ((Shape2) => (Shape2[Shape2.None = 0] = "None", Shape2[Shape2.Sphere = 1] = "Sphere", Shape2[Shape2.Capsule = 2] = "Capsule", Shape2[Shape2.Box = 3] = "Box", Shape2[Shape2.Plane = 4] = "Plane", Shape2[Shape2.ConvexMesh = 5] = "ConvexMesh", Shape2[Shape2.TriangleMesh = 6] = "TriangleMesh", Shape2))(Shape || {});
  var MeshAttribute = ((MeshAttribute2) => (MeshAttribute2[MeshAttribute2.Position = 0] = "Position", MeshAttribute2[MeshAttribute2.Tangent = 1] = "Tangent", MeshAttribute2[MeshAttribute2.Normal = 2] = "Normal", MeshAttribute2[MeshAttribute2.TextureCoordinate = 3] = "TextureCoordinate", MeshAttribute2[MeshAttribute2.Color = 4] = "Color", MeshAttribute2[MeshAttribute2.JointId = 5] = "JointId", MeshAttribute2[MeshAttribute2.JointWeight = 6] = "JointWeight", MeshAttribute2[MeshAttribute2.SecondaryTextureCoordinate = 7] = "SecondaryTextureCoordinate", MeshAttribute2))(MeshAttribute || {});
  var GraphicsApi = ((GraphicsApi2) => (GraphicsApi2[GraphicsApi2.WebGL2 = 0] = "WebGL2", GraphicsApi2[GraphicsApi2.WebGPU = 1] = "WebGPU", GraphicsApi2))(GraphicsApi || {});
  function isMeshShape(shape) {
    return shape === 5 || shape === 6;
  }
  function isBaseComponentClass(value) {
    return !!value && value.hasOwnProperty("_isBaseComponent") && value._isBaseComponent;
  }
  var SQRT_3 = Math.sqrt(3);
  var _a;
  var Component3 = (_a = class {
    static _pack(scene, id) {
      return scene << 22 | id;
    }
    static _inheritProperties() {
      inheritProperties(this);
    }
    _manager;
    _id;
    _localId;
    _object;
    _indexInSystem = null;
    _scene;
    constructor(scene, manager = -1, id = -1) {
      this._scene = scene, this._manager = manager, this._localId = id, this._id = _a._pack(scene._index, id), this._object = null;
    }
    get scene() {
      return this._scene;
    }
    get engine() {
      return this._scene.engine;
    }
    get type() {
      return this.constructor.TypeName;
    }
    get object() {
      if (!this._object) {
        let objectId = this.engine.wasm._wl_component_get_object(this._manager, this._id);
        this._object = this._scene.wrap(objectId);
      }
      return this._object;
    }
    set active(active) {
      this.engine.wasm._wl_component_setActive(this._manager, this._id, active);
    }
    get active() {
      return this.markedActive && this._scene.isActive;
    }
    get markedActive() {
      return this.engine.wasm._wl_component_isActive(this._manager, this._id) != 0;
    }
    copy(src) {
      let properties = this.constructor.Properties;
      if (!properties)
        return this;
      for (let name in properties) {
        let property2 = properties[name], value = src[name];
        if (value === void 0)
          continue;
        let cloner = property2.cloner ?? defaultPropertyCloner;
        this[name] = cloner.clone(property2.type, value);
      }
      return this;
    }
    destroy() {
      let manager = this._manager;
      manager < 0 || this._id < 0 || this.engine.wasm._wl_component_remove(manager, this._id);
    }
    equals(otherComponent) {
      return otherComponent ? this._manager === otherComponent._manager && this._id === otherComponent._id : false;
    }
    resetProperties() {
      return resetComponentProperties(this), this;
    }
    reset() {
      return this.resetProperties();
    }
    validateProperties() {
      let ctor = this.constructor;
      if (ctor.Properties) {
        for (let name in ctor.Properties)
          if (ctor.Properties[name].required && !this[name])
            throw new Error(`Property '${name}' is required but was not initialized`);
      }
    }
    toString() {
      return this.isDestroyed ? "Component(destroyed)" : `Component('${this.type}', ${this._localId})`;
    }
    get isDestroyed() {
      return this._id < 0;
    }
    _copy(src, offsetsPtr, copyInfoPtr) {
      let wasm = this.engine.wasm, offsets = wasm.HEAPU32, offsetsStart = offsetsPtr >>> 2, copyInfoStart = copyInfoPtr >>> 1, srcRootIndex = wasm.HEAPU16[copyInfoStart], srcRootSize = wasm.HEAPU16[copyInfoStart + 1], dstRootIndex = wasm.HEAPU16[copyInfoStart + 2], destScene = this._scene, ctor = this.constructor;
      for (let name in ctor.Properties) {
        let value = src[name];
        if (value === null) {
          this[name] = null;
          continue;
        }
        let prop = ctor.Properties[name], offset2 = offsets[offsetsStart + prop.type], retargeted = null;
        switch (prop.type) {
          case 6: {
            let index = wasm._wl_object_index(value._id) + offset2, dist3 = index - srcRootIndex;
            dist3 >= 0 && dist3 <= srcRootSize && (index = dstRootIndex + dist3);
            let id = wasm._wl_object_id(destScene._index, index);
            retargeted = destScene.wrap(id);
            break;
          }
          case 10:
            retargeted = destScene.animations.wrap(offset2 + value._index);
            break;
          case 11:
            retargeted = destScene.skins.wrap(offset2 + value._index);
            break;
          default:
            retargeted = (prop.cloner ?? defaultPropertyCloner).clone(prop.type, value);
            break;
        }
        this[name] = retargeted;
      }
      return this;
    }
    _triggerInit() {
      if (this.init)
        try {
          this.init();
        } catch (e2) {
          this.engine.log.error(2, `Exception during ${this.type} init() on object ${this.object.name}`), this.engine.log.error(2, e2);
        }
      let oldActivate = this.onActivate;
      this.onActivate = function() {
        this.onActivate = oldActivate;
        let failed = false;
        try {
          this.validateProperties();
        } catch (e2) {
          this.engine.log.error(2, `Exception during ${this.type} validateProperties() on object ${this.object.name}`), this.engine.log.error(2, e2), failed = true;
        }
        try {
          this.start?.();
        } catch (e2) {
          this.engine.log.error(2, `Exception during ${this.type} start() on object ${this.object.name}`), this.engine.log.error(2, e2), failed = true;
        }
        if (failed || !this.markedActive) {
          failed && (this.active = false);
          return;
        }
        if (this.onActivate)
          try {
            this.onActivate();
          } catch (e2) {
            this.engine.log.error(2, `Exception during ${this.type} onActivate() on object ${this.object.name}`), this.engine.log.error(2, e2);
          }
      };
    }
    _triggerUpdate(dt) {
      if (this.update)
        try {
          this.update(dt);
        } catch (e2) {
          this.engine.log.error(2, `Exception during ${this.type} update() on object ${this.object.name}`), this.engine.log.error(2, e2), this.engine.wasm._deactivate_component_on_error && (this.active = false);
        }
    }
    _triggerOnActivate() {
      if (this.onActivate)
        try {
          this.onActivate();
        } catch (e2) {
          this.engine.log.error(2, `Exception during ${this.type} onActivate() on object ${this.object.name}`), this.engine.log.error(2, e2);
        }
    }
    _triggerOnDeactivate() {
      if (this.onDeactivate)
        try {
          this.onDeactivate();
        } catch (e2) {
          this.engine.log.error(2, `Exception during ${this.type} onDeactivate() on object ${this.object.name}`), this.engine.log.error(2, e2);
        }
    }
    _triggerOnDestroy() {
      try {
        this.onDestroy && this.onDestroy();
      } catch (e2) {
        this.engine.log.error(2, `Exception during ${this.type} onDestroy() on object ${this.object.name}`), this.engine.log.error(2, e2);
      }
      this._scene._components.destroy(this);
    }
  }, __publicField(_a, "_isBaseComponent", true), __publicField(_a, "_propertyOrder", []), __publicField(_a, "TypeName"), __publicField(_a, "Properties"), __publicField(_a, "InheritProperties"), __publicField(_a, "onRegister"), __publicField(_a, "UpdateAfter"), __publicField(_a, "UpdateBefore"), _a);
  var _a2;
  var BrokenComponent = (_a2 = class extends Component3 {
  }, __publicField(_a2, "TypeName", "__broken-component__"), _a2);
  function inheritProperties(target) {
    let chain = [], curr = target;
    for (; curr && !isBaseComponentClass(curr); ) {
      let comp = curr;
      if (!(comp.hasOwnProperty("InheritProperties") ? comp.InheritProperties : true))
        break;
      comp.hasOwnProperty("Properties") && chain.push(comp), curr = Object.getPrototypeOf(curr);
    }
    if (!chain.length || chain.length === 1 && chain[0] === target)
      return;
    let merged = {};
    for (let i2 = chain.length - 1; i2 >= 0; --i2)
      Object.assign(merged, chain[i2].Properties);
    target.Properties = merged;
  }
  var _a3;
  var CollisionComponent = (_a3 = class extends Component3 {
    getExtents(out = new Float32Array(3)) {
      let wasm = this.engine.wasm, ptr = wasm._wl_collision_component_get_extents(this._id) / 4;
      return out[0] = wasm.HEAPF32[ptr], out[1] = wasm.HEAPF32[ptr + 1], out[2] = wasm.HEAPF32[ptr + 2], out;
    }
    get collider() {
      return this.engine.wasm._wl_collision_component_get_collider(this._id);
    }
    set collider(collider) {
      this.engine.wasm._wl_collision_component_set_collider(this._id, collider);
    }
    get extents() {
      let wasm = this.engine.wasm;
      return new Float32Array(wasm.HEAPF32.buffer, wasm._wl_collision_component_get_extents(this._id), 3);
    }
    set extents(extents) {
      let wasm = this.engine.wasm, ptr = wasm._wl_collision_component_get_extents(this._id) / 4;
      wasm.HEAPF32[ptr] = extents[0], wasm.HEAPF32[ptr + 1] = extents[1], wasm.HEAPF32[ptr + 2] = extents[2];
    }
    get radius() {
      let wasm = this.engine.wasm;
      if (this.collider === 0)
        return wasm.HEAPF32[wasm._wl_collision_component_get_extents(this._id) >> 2];
      let extents = new Float32Array(wasm.HEAPF32.buffer, wasm._wl_collision_component_get_extents(this._id), 3), x2 = extents[0] * extents[0], y2 = extents[1] * extents[1], z2 = extents[2] * extents[2];
      return Math.sqrt(x2 + y2 + z2) / 2;
    }
    set radius(radius) {
      let length6 = this.collider === 0 ? radius : 2 * radius / SQRT_3;
      this.extents.set([length6, length6, length6]);
    }
    get group() {
      return this.engine.wasm._wl_collision_component_get_group(this._id);
    }
    set group(group) {
      this.engine.wasm._wl_collision_component_set_group(this._id, group);
    }
    set visualize(b2) {
      this.engine.wasm._wl_collision_component_set_visualize(this._id, b2);
    }
    get visualize() {
      return !!this.engine.wasm._wl_collision_component_get_visualize(this._id);
    }
    queryOverlaps() {
      let count = this.engine.wasm._wl_collision_component_query_overlaps(this._id, this.engine.wasm._tempMem, this.engine.wasm._tempMemSize >> 1), overlaps = new Array(count);
      for (let i2 = 0; i2 < count; ++i2) {
        let id = this.engine.wasm._tempMemUint16[i2];
        overlaps[i2] = this._scene._components.wrapCollision(id);
      }
      return overlaps;
    }
  }, __publicField(_a3, "TypeName", "collision"), _a3);
  __decorateClass2([nativeProperty()], CollisionComponent.prototype, "collider", 1), __decorateClass2([nativeProperty()], CollisionComponent.prototype, "extents", 1), __decorateClass2([nativeProperty()], CollisionComponent.prototype, "group", 1), __decorateClass2([nativeProperty()], CollisionComponent.prototype, "visualize", 1);
  var _a4;
  var TextComponent = (_a4 = class extends Component3 {
    get alignment() {
      return this.engine.wasm._wl_text_component_get_horizontal_alignment(this._id);
    }
    set alignment(alignment) {
      this.engine.wasm._wl_text_component_set_horizontal_alignment(this._id, alignment);
    }
    get verticalAlignment() {
      return this.engine.wasm._wl_text_component_get_vertical_alignment(this._id);
    }
    set verticalAlignment(verticalAlignment) {
      this.engine.wasm._wl_text_component_set_vertical_alignment(this._id, verticalAlignment);
    }
    get justification() {
      return this.verticalAlignment;
    }
    set justification(justification) {
      this.verticalAlignment = justification;
    }
    get justified() {
      return !!this.engine.wasm._wl_text_component_get_justified(this._id);
    }
    set justified(justified) {
      this.engine.wasm._wl_text_component_set_justified(this._id, justified);
    }
    get characterSpacing() {
      return this.engine.wasm._wl_text_component_get_character_spacing(this._id);
    }
    set characterSpacing(spacing) {
      this.engine.wasm._wl_text_component_set_character_spacing(this._id, spacing);
    }
    get lineSpacing() {
      return this.engine.wasm._wl_text_component_get_line_spacing(this._id);
    }
    set lineSpacing(spacing) {
      this.engine.wasm._wl_text_component_set_line_spacing(this._id, spacing);
    }
    get effect() {
      return this.engine.wasm._wl_text_component_get_effect(this._id);
    }
    set effect(effect) {
      this.engine.wasm._wl_text_component_set_effect(this._id, effect);
    }
    get effectOffset() {
      return this.getEffectOffset();
    }
    set effectOffset(offset2) {
      this.setEffectOffset(offset2);
    }
    getEffectOffset(out = new Float32Array(2)) {
      let wasm = this.engine.wasm;
      return wasm._wl_text_component_get_effectOffset(this._id, wasm._tempMem), out[0] = wasm._tempMemFloat[0], out[1] = wasm._tempMemFloat[1], out;
    }
    setEffectOffset(offset2) {
      let wasm = this.engine.wasm;
      wasm._tempMemFloat.set(offset2), wasm._wl_text_component_set_effectOffset(this._id, wasm._tempMem);
    }
    get wrapMode() {
      return this.engine.wasm._wl_text_component_get_wrapMode(this._id);
    }
    set wrapMode(wrapMode) {
      this.engine.wasm._wl_text_component_set_wrapMode(this._id, wrapMode);
    }
    get wrapWidth() {
      return this.engine.wasm._wl_text_component_get_wrapWidth(this._id);
    }
    set wrapWidth(width) {
      this.engine.wasm._wl_text_component_set_wrapWidth(this._id, width);
    }
    get text() {
      let wasm = this.engine.wasm, ptr = wasm._wl_text_component_get_text(this._id);
      return wasm.UTF8ToString(ptr);
    }
    set text(text) {
      let wasm = this.engine.wasm;
      wasm._wl_text_component_set_text(this._id, wasm.tempUTF8(text.toString()));
    }
    set material(material) {
      let matIndex = material ? material._id : 0;
      this.engine.wasm._wl_text_component_set_material(this._id, matIndex);
    }
    get material() {
      let index = this.engine.wasm._wl_text_component_get_material(this._id);
      return this.engine.materials.wrap(index);
    }
    getBoundingBoxForText(text, out = new Float32Array(4)) {
      let wasm = this.engine.wasm, textPtr = wasm.tempUTF8(text, 4 * 4);
      return this.engine.wasm._wl_text_component_get_boundingBox(this._id, textPtr, wasm._tempMem), out[0] = wasm._tempMemFloat[0], out[1] = wasm._tempMemFloat[1], out[2] = wasm._tempMemFloat[2], out[3] = wasm._tempMemFloat[3], out;
    }
    getBoundingBox(out = new Float32Array(4)) {
      let wasm = this.engine.wasm;
      return this.engine.wasm._wl_text_component_get_boundingBox(this._id, 0, wasm._tempMem), out[0] = wasm._tempMemFloat[0], out[1] = wasm._tempMemFloat[1], out[2] = wasm._tempMemFloat[2], out[3] = wasm._tempMemFloat[3], out;
    }
  }, __publicField(_a4, "TypeName", "text"), _a4);
  __decorateClass2([nativeProperty()], TextComponent.prototype, "alignment", 1), __decorateClass2([nativeProperty()], TextComponent.prototype, "verticalAlignment", 1), __decorateClass2([nativeProperty()], TextComponent.prototype, "justification", 1), __decorateClass2([nativeProperty()], TextComponent.prototype, "justified", 1), __decorateClass2([nativeProperty()], TextComponent.prototype, "characterSpacing", 1), __decorateClass2([nativeProperty()], TextComponent.prototype, "lineSpacing", 1), __decorateClass2([nativeProperty()], TextComponent.prototype, "effect", 1), __decorateClass2([nativeProperty()], TextComponent.prototype, "effectOffset", 1), __decorateClass2([nativeProperty()], TextComponent.prototype, "wrapMode", 1), __decorateClass2([nativeProperty()], TextComponent.prototype, "wrapWidth", 1), __decorateClass2([nativeProperty()], TextComponent.prototype, "text", 1), __decorateClass2([nativeProperty()], TextComponent.prototype, "material", 1);
  var _a5;
  var ViewComponent = (_a5 = class extends Component3 {
    get projectionType() {
      return this.engine.wasm._wl_view_component_get_projectionType(this._id);
    }
    set projectionType(type) {
      this.engine.wasm._wl_view_component_set_projectionType(this._id, type);
    }
    getProjectionMatrix(out = new Float32Array(16)) {
      let wasm = this.engine.wasm;
      wasm.requireTempMem(16 * 4), wasm._wl_view_component_get_projectionMatrix(this._id, wasm._tempMem);
      for (let i2 = 0; i2 < 16; ++i2)
        out[i2] = wasm._tempMemFloat[i2];
      return out;
    }
    get projectionMatrix() {
      return this.getProjectionMatrix();
    }
    _setProjectionMatrix(v2) {
      let wasm = this._scene.engine.wasm;
      wasm.requireTempMem(16 * 4), wasm._tempMemFloat.set(v2), wasm._wl_view_component_set_projectionMatrix(this._id, wasm._tempMem);
    }
    _generateProjectionMatrix() {
      this._scene.engine.wasm._wl_view_component_generate_projectionMatrix(this._id);
    }
    get near() {
      return this.engine.wasm._wl_view_component_get_near(this._id);
    }
    set near(near) {
      this.engine.wasm._wl_view_component_set_near(this._id, near), this.engine.xr && this.scene.isActive && this.active && this.engine.webxr.updateProjectionParams(near, this.far);
    }
    get far() {
      return this.engine.wasm._wl_view_component_get_far(this._id);
    }
    set far(far) {
      this.engine.wasm._wl_view_component_set_far(this._id, far), this.engine.xr && this.scene.isActive && this.active && this.engine.webxr.updateProjectionParams(this.near, far);
    }
    get fov() {
      return this.engine.wasm._wl_view_component_get_fov(this._id);
    }
    set fov(fov) {
      this.engine.wasm._wl_view_component_set_fov(this._id, fov);
    }
    getViewport(out = new Int32Array(4)) {
      let wasm = this.engine.wasm, ptr = wasm._wl_view_component_get_viewport(this._id) / 4;
      for (let i2 = 0; i2 < 4; ++i2)
        out[i2] = wasm.HEAP32[ptr + i2];
      return out;
    }
    get viewport() {
      return this.getViewport();
    }
    _setViewport(x2, y2, width, height) {
      this._scene.engine.wasm._wl_view_component_set_viewport(this._id, x2, y2, width, height);
    }
    get extent() {
      return this.engine.wasm._wl_view_component_get_extent(this._id);
    }
    set extent(extent) {
      this.engine.wasm._wl_view_component_set_extent(this._id, extent);
    }
    get exposure() {
      return this.engine.wasm._wl_view_component_get_exposure(this._id);
    }
    set exposure(exposure) {
      this.engine.wasm._wl_view_component_set_exposure(this._id, exposure);
    }
    getDirectionForScreenPosition(x2, y2, out = new Float32Array(3)) {
      let wasm = this.engine.wasm;
      return this.getViewport(wasm._tempMemInt), x2 = (x2 + 0.5) / Math.max(wasm._tempMemInt[2], 1), y2 = (y2 + 0.5) / Math.max(wasm._tempMemInt[3], 1), x2 = x2 * 2 - 1, y2 = -y2 * 2 + 1, wasm._wl_view_component_get_directionForScreenPosition(this._id, x2, y2, wasm._tempMem), out[0] = wasm._tempMemFloat[0], out[1] = wasm._tempMemFloat[1], out[2] = wasm._tempMemFloat[2], out;
    }
  }, __publicField(_a5, "TypeName", "view"), _a5);
  __decorateClass2([nativeProperty()], ViewComponent.prototype, "projectionType", 1), __decorateClass2([enumerable()], ViewComponent.prototype, "projectionMatrix", 1), __decorateClass2([nativeProperty()], ViewComponent.prototype, "near", 1), __decorateClass2([nativeProperty()], ViewComponent.prototype, "far", 1), __decorateClass2([nativeProperty()], ViewComponent.prototype, "fov", 1), __decorateClass2([enumerable()], ViewComponent.prototype, "viewport", 1), __decorateClass2([nativeProperty()], ViewComponent.prototype, "extent", 1), __decorateClass2([nativeProperty()], ViewComponent.prototype, "exposure", 1);
  var _a6;
  var InputComponent = (_a6 = class extends Component3 {
    get inputType() {
      return this.engine.wasm._wl_input_component_get_type(this._id);
    }
    set inputType(type) {
      this.engine.wasm._wl_input_component_set_type(this._id, type);
    }
    get xrInputSource() {
      let xr = this.engine.xr;
      if (!xr)
        return null;
      for (let inputSource of xr.session.inputSources)
        if (inputSource.handedness == this.handedness)
          return inputSource;
      return null;
    }
    get handedness() {
      let inputType = this.inputType;
      return inputType == 4 || inputType == 6 || inputType == 2 ? "right" : inputType == 3 || inputType == 5 || inputType == 1 ? "left" : null;
    }
  }, __publicField(_a6, "TypeName", "input"), _a6);
  __decorateClass2([nativeProperty()], InputComponent.prototype, "inputType", 1), __decorateClass2([enumerable()], InputComponent.prototype, "xrInputSource", 1), __decorateClass2([enumerable()], InputComponent.prototype, "handedness", 1);
  var _a7;
  var LightComponent = (_a7 = class extends Component3 {
    getColor(out = new Float32Array(3)) {
      let wasm = this.engine.wasm, ptr = wasm._wl_light_component_get_color(this._id) / 4;
      return out[0] = wasm.HEAPF32[ptr], out[1] = wasm.HEAPF32[ptr + 1], out[2] = wasm.HEAPF32[ptr + 2], out;
    }
    setColor(c2) {
      let wasm = this.engine.wasm, ptr = wasm._wl_light_component_get_color(this._id) / 4;
      wasm.HEAPF32[ptr] = c2[0], wasm.HEAPF32[ptr + 1] = c2[1], wasm.HEAPF32[ptr + 2] = c2[2];
    }
    get color() {
      let wasm = this.engine.wasm;
      return new Float32Array(wasm.HEAPF32.buffer, wasm._wl_light_component_get_color(this._id), 3);
    }
    set color(c2) {
      this.color.set(c2);
    }
    get lightType() {
      return this.engine.wasm._wl_light_component_get_type(this._id);
    }
    set lightType(t2) {
      this.engine.wasm._wl_light_component_set_type(this._id, t2);
    }
    get intensity() {
      return this.engine.wasm._wl_light_component_get_intensity(this._id);
    }
    set intensity(intensity) {
      this.engine.wasm._wl_light_component_set_intensity(this._id, intensity);
    }
    get outerAngle() {
      return this.engine.wasm._wl_light_component_get_outerAngle(this._id);
    }
    set outerAngle(angle3) {
      this.engine.wasm._wl_light_component_set_outerAngle(this._id, angle3);
    }
    get innerAngle() {
      return this.engine.wasm._wl_light_component_get_innerAngle(this._id);
    }
    set innerAngle(angle3) {
      this.engine.wasm._wl_light_component_set_innerAngle(this._id, angle3);
    }
    get shadows() {
      return !!this.engine.wasm._wl_light_component_get_shadows(this._id);
    }
    set shadows(b2) {
      this.engine.wasm._wl_light_component_set_shadows(this._id, b2);
    }
    get shadowRange() {
      return this.engine.wasm._wl_light_component_get_shadowRange(this._id);
    }
    set shadowRange(range) {
      this.engine.wasm._wl_light_component_set_shadowRange(this._id, range);
    }
    get shadowBias() {
      return this.engine.wasm._wl_light_component_get_shadowBias(this._id);
    }
    set shadowBias(bias) {
      this.engine.wasm._wl_light_component_set_shadowBias(this._id, bias);
    }
    get shadowNormalBias() {
      return this.engine.wasm._wl_light_component_get_shadowNormalBias(this._id);
    }
    set shadowNormalBias(bias) {
      this.engine.wasm._wl_light_component_set_shadowNormalBias(this._id, bias);
    }
    get shadowTexelSize() {
      return this.engine.wasm._wl_light_component_get_shadowTexelSize(this._id);
    }
    set shadowTexelSize(size) {
      this.engine.wasm._wl_light_component_set_shadowTexelSize(this._id, size);
    }
    get cascadeCount() {
      return this.engine.wasm._wl_light_component_get_cascadeCount(this._id);
    }
    set cascadeCount(count) {
      this.engine.wasm._wl_light_component_set_cascadeCount(this._id, count);
    }
  }, __publicField(_a7, "TypeName", "light"), _a7);
  __decorateClass2([nativeProperty()], LightComponent.prototype, "color", 1), __decorateClass2([nativeProperty()], LightComponent.prototype, "lightType", 1), __decorateClass2([nativeProperty()], LightComponent.prototype, "intensity", 1), __decorateClass2([nativeProperty()], LightComponent.prototype, "outerAngle", 1), __decorateClass2([nativeProperty()], LightComponent.prototype, "innerAngle", 1), __decorateClass2([nativeProperty()], LightComponent.prototype, "shadows", 1), __decorateClass2([nativeProperty()], LightComponent.prototype, "shadowRange", 1), __decorateClass2([nativeProperty()], LightComponent.prototype, "shadowBias", 1), __decorateClass2([nativeProperty()], LightComponent.prototype, "shadowNormalBias", 1), __decorateClass2([nativeProperty()], LightComponent.prototype, "shadowTexelSize", 1), __decorateClass2([nativeProperty()], LightComponent.prototype, "cascadeCount", 1);
  var _a8;
  var AnimationComponent = (_a8 = class extends Component3 {
    onEvent = new Emitter();
    set animation(anim) {
      if (this.scene.assertOrigin(anim), anim instanceof AnimationGraph) {
        this.animationGraph = anim;
        return;
      }
      this.engine.wasm._wl_animation_component_set_animation(this._id, anim ? anim._id : 0);
    }
    get animation() {
      let index = this.engine.wasm._wl_animation_component_get_animation(this._id);
      return this._scene.animations.wrap(index);
    }
    get animationGraph() {
      let index = this.engine.wasm._wl_animation_component_get_animationGraph(this._id);
      return this.scene.animationsGraphs.wrap(index);
    }
    set animationGraph(graph) {
      this.engine.wasm._wl_animation_component_set_animationGraph(this._id, graph ? graph._id : 0);
    }
    set playCount(playCount) {
      this.engine.wasm._wl_animation_component_set_playCount(this._id, playCount);
    }
    get playCount() {
      return this.engine.wasm._wl_animation_component_get_playCount(this._id);
    }
    set speed(speed) {
      this.engine.wasm._wl_animation_component_set_speed(this._id, speed);
    }
    get speed() {
      return this.engine.wasm._wl_animation_component_get_speed(this._id);
    }
    get state() {
      return this.engine.wasm._wl_animation_component_state(this._id);
    }
    get rootMotionMode() {
      return this.engine.wasm._wl_animation_component_get_rootMotionMode(this._id);
    }
    set rootMotionMode(mode) {
      this.engine.wasm._wl_animation_component_set_rootMotionMode(this._id, mode);
    }
    get iteration() {
      return this.engine.wasm._wl_animation_component_get_iteration(this._id);
    }
    get position() {
      return this.engine.wasm._wl_animation_component_get_position(this._id);
    }
    get duration() {
      return this.engine.wasm._wl_animation_component_get_duration(this._id);
    }
    play() {
      this.engine.wasm._wl_animation_component_play(this._id);
    }
    stop() {
      this.engine.wasm._wl_animation_component_stop(this._id);
    }
    pause() {
      this.engine.wasm._wl_animation_component_pause(this._id);
    }
    getFloatParameter(name) {
      let wasm = this.engine.wasm, index = wasm._wl_animation_component_getGraphParamIndex(this._id, wasm.tempUTF8(name));
      if (index === -1)
        throw Error(`Missing parameter '${name}'`);
      return wasm._wl_animation_component_getGraphParamValue(this._id, index, wasm._tempMem), wasm._tempMemFloat[0];
    }
    setFloatParameter(name, value) {
      let wasm = this.engine.wasm, index = wasm._wl_animation_component_getGraphParamIndex(this._id, wasm.tempUTF8(name));
      if (index === -1)
        throw Error(`Missing parameter '${name}'`);
      wasm._tempMemFloat[0] = value, wasm._wl_animation_component_setGraphParamValue(this._id, index, wasm._tempMem);
    }
    getRootMotionTranslation(out = new Float32Array(3)) {
      let wasm = this.engine.wasm;
      return wasm._wl_animation_component_get_rootMotion_translation(this._id, wasm._tempMem), out[0] = wasm._tempMemFloat[0], out[1] = wasm._tempMemFloat[1], out[2] = wasm._tempMemFloat[2], out;
    }
    getRootMotionRotation(out = new Float32Array(3)) {
      let wasm = this.engine.wasm;
      return wasm._wl_animation_component_get_rootMotion_rotation(this._id, wasm._tempMem), out[0] = wasm._tempMemFloat[0], out[1] = wasm._tempMemFloat[1], out[2] = wasm._tempMemFloat[2], out;
    }
  }, __publicField(_a8, "TypeName", "animation"), _a8);
  __decorateClass2([nativeProperty()], AnimationComponent.prototype, "animation", 1), __decorateClass2([nativeProperty()], AnimationComponent.prototype, "animationGraph", 1), __decorateClass2([nativeProperty()], AnimationComponent.prototype, "playCount", 1), __decorateClass2([nativeProperty()], AnimationComponent.prototype, "speed", 1), __decorateClass2([enumerable()], AnimationComponent.prototype, "state", 1), __decorateClass2([nativeProperty()], AnimationComponent.prototype, "rootMotionMode", 1);
  var _a9;
  var MeshComponent = (_a9 = class extends Component3 {
    set material(material) {
      this.engine.wasm._wl_mesh_component_set_material(this._id, material ? material._id : 0);
    }
    get material() {
      let index = this.engine.wasm._wl_mesh_component_get_material(this._id);
      return this.engine.materials.wrap(index);
    }
    get mesh() {
      let index = this.engine.wasm._wl_mesh_component_get_mesh(this._id);
      return this.engine.meshes.wrap(index);
    }
    set mesh(mesh) {
      this.engine.wasm._wl_mesh_component_set_mesh(this._id, mesh?._id ?? 0);
    }
    get skin() {
      let index = this.engine.wasm._wl_mesh_component_get_skin(this._id);
      return this._scene.skins.wrap(index);
    }
    set skin(skin) {
      this.scene.assertOrigin(skin), this.engine.wasm._wl_mesh_component_set_skin(this._id, skin ? skin._id : 0);
    }
    get morphTargets() {
      let index = this.engine.wasm._wl_mesh_component_get_morph_targets(this._id);
      return this.engine.morphTargets.wrap(index);
    }
    set morphTargets(morphTargets) {
      this.engine.wasm._wl_mesh_component_set_morph_targets(this._id, morphTargets?._id ?? 0);
    }
    get morphTargetWeights() {
      return this.getMorphTargetWeights();
    }
    set morphTargetWeights(weights) {
      this.setMorphTargetWeights(weights);
    }
    getMorphTargetWeights(out) {
      let wasm = this.engine.wasm, count = wasm._wl_mesh_component_get_morph_target_weights(this._id, wasm._tempMem);
      out || (out = new Float32Array(count));
      for (let i2 = 0; i2 < count; ++i2)
        out[i2] = wasm._tempMemFloat[i2];
      return out;
    }
    getMorphTargetWeight(target) {
      let count = this.morphTargets?.count ?? 0;
      if (target >= count)
        throw new Error(`Index ${target} is out of bounds for ${count} targets`);
      return this.engine.wasm._wl_mesh_component_get_morph_target_weight(this._id, target);
    }
    setMorphTargetWeights(weights) {
      let count = this.morphTargets?.count ?? 0;
      if (weights.length !== count)
        throw new Error(`Expected ${count} weights but got ${weights.length}`);
      let wasm = this.engine.wasm;
      wasm._tempMemFloat.set(weights), wasm._wl_mesh_component_set_morph_target_weights(this._id, wasm._tempMem, weights.length);
    }
    setMorphTargetWeight(target, weight) {
      let count = this.morphTargets?.count ?? 0;
      if (target >= count)
        throw new Error(`Index ${target} is out of bounds for ${count} targets`);
      this.engine.wasm._wl_mesh_component_set_morph_target_weight(this._id, target, weight);
    }
  }, __publicField(_a9, "TypeName", "mesh"), _a9);
  __decorateClass2([nativeProperty()], MeshComponent.prototype, "material", 1), __decorateClass2([nativeProperty()], MeshComponent.prototype, "mesh", 1), __decorateClass2([nativeProperty()], MeshComponent.prototype, "skin", 1), __decorateClass2([nativeProperty()], MeshComponent.prototype, "morphTargets", 1), __decorateClass2([nativeProperty()], MeshComponent.prototype, "morphTargetWeights", 1);
  var ParticleReplacementPolicy = ((ParticleReplacementPolicy2) => (ParticleReplacementPolicy2[ParticleReplacementPolicy2.DontReplace = 0] = "DontReplace", ParticleReplacementPolicy2[ParticleReplacementPolicy2.ReplaceOldest = 1] = "ReplaceOldest", ParticleReplacementPolicy2))(ParticleReplacementPolicy || {});
  var _a10;
  var ParticleEffectComponent = (_a10 = class extends Component3 {
    get particleEffect() {
      let index = this.engine.wasm._wl_particleEffect_component_get_particleEffect(this._id);
      return this.engine.particleEffects.wrap(index);
    }
    set particleEffect(particleEffect) {
      this.engine.wasm._wl_particleEffect_component_set_particleEffect(this._id, particleEffect?._id ?? 0);
    }
    spawn(count = 1, lifetime = 0, replacementPolicy = 0) {
      if (lifetime ??= 0, count < 0)
        throw new Error("Particle count must be non-negative");
      if (lifetime < 0)
        throw new Error("Particle lifetime must be non-negative");
      return this.engine.wasm._wl_particleEffect_component_spawnParticles(this._id, count, lifetime, replacementPolicy);
    }
    get aliveCount() {
      return this.engine.wasm._wl_particleEffect_component_aliveCount(this._id);
    }
    get ids() {
      let offset2 = this.engine.wasm._wl_particleEffect_component_get_ids(this._id);
      return offset2 ? new Uint16Array(this.engine.wasm.HEAPU16.buffer, offset2, this.particleEffect.maxCount) : null;
    }
    get transforms() {
      let offset2 = this.engine.wasm._wl_particleEffect_component_get_transforms(this._id);
      return offset2 ? new AttributeAccessor(this.engine, { attribute: 0, offset: offset2, stride: 4 * 8, formatSize: 4 * 8, componentCount: 8, arraySize: 1, length: this.particleEffect.maxCount, bufferType: Float32Array }) : null;
    }
    get scalings() {
      let offset2 = this.engine.wasm._wl_particleEffect_component_get_scalings(this._id);
      return offset2 ? new AttributeAccessor(this.engine, { attribute: 0, offset: offset2, stride: 4 * 3, formatSize: 4 * 3, componentCount: 3, arraySize: 1, length: this.particleEffect.maxCount, bufferType: Float32Array }) : null;
    }
    get lifetimes() {
      let offset2 = this.engine.wasm._wl_particleEffect_component_get_lifetimes(this._id);
      return offset2 ? new AttributeAccessor(this.engine, { attribute: 0, offset: offset2, stride: 4 * 2, formatSize: 4 * 2, componentCount: 2, arraySize: 1, length: this.particleEffect.maxCount, bufferType: Float32Array }) : null;
    }
    get colors() {
      let offset2 = this.engine.wasm._wl_particleEffect_component_get_colors(this._id);
      return offset2 ? new AttributeAccessor(this.engine, { attribute: 0, offset: offset2, stride: 4 * 4, formatSize: 4 * 4, componentCount: 4, arraySize: 1, length: this.particleEffect.maxCount, bufferType: Float32Array }) : null;
    }
    get instanceData() {
      let offset2 = this.engine.wasm._wl_particleEffect_component_get_instanceData(this._id);
      return offset2 ? new AttributeAccessor(this.engine, { attribute: 0, offset: offset2, stride: 4 * 4, formatSize: 4 * 4, componentCount: 4, arraySize: 1, length: this.particleEffect.maxCount, bufferType: Float32Array }) : null;
    }
    update(count) {
      this.engine.wasm._wl_particleEffect_component_update(this._id, count);
    }
  }, __publicField(_a10, "TypeName", "particle-effect"), _a10);
  __decorateClass2([nativeProperty()], ParticleEffectComponent.prototype, "particleEffect", 1);
  var LockAxis = ((LockAxis2) => (LockAxis2[LockAxis2.None = 0] = "None", LockAxis2[LockAxis2.X = 1] = "X", LockAxis2[LockAxis2.Y = 2] = "Y", LockAxis2[LockAxis2.Z = 4] = "Z", LockAxis2))(LockAxis || {});
  var _a11;
  var PhysXComponent = (_a11 = class extends Component3 {
    getTranslationOffset(out = new Float32Array(3)) {
      let wasm = this.engine.wasm;
      return wasm._wl_physx_component_get_offsetTranslation(this._id, wasm._tempMem), out[0] = wasm._tempMemFloat[0], out[1] = wasm._tempMemFloat[1], out[2] = wasm._tempMemFloat[2], out;
    }
    getRotationOffset(out = new Float32Array(4)) {
      let wasm = this.engine.wasm, ptr = wasm._wl_physx_component_get_offsetTransform(this._id) >> 2;
      return out[0] = wasm.HEAPF32[ptr], out[1] = wasm.HEAPF32[ptr + 1], out[2] = wasm.HEAPF32[ptr + 2], out[3] = wasm.HEAPF32[ptr + 3], out;
    }
    getExtents(out = new Float32Array(3)) {
      let wasm = this.engine.wasm, ptr = wasm._wl_physx_component_get_extents(this._id) / 4;
      return out[0] = wasm.HEAPF32[ptr], out[1] = wasm.HEAPF32[ptr + 1], out[2] = wasm.HEAPF32[ptr + 2], out;
    }
    getLinearVelocity(out = new Float32Array(3)) {
      let wasm = this.engine.wasm, tempMemFloat = wasm._tempMemFloat;
      return wasm._wl_physx_component_get_linearVelocity(this._id, wasm._tempMem), out[0] = tempMemFloat[0], out[1] = tempMemFloat[1], out[2] = tempMemFloat[2], out;
    }
    getAngularVelocity(out = new Float32Array(3)) {
      let wasm = this.engine.wasm, tempMemFloat = wasm._tempMemFloat;
      return wasm._wl_physx_component_get_angularVelocity(this._id, wasm._tempMem), out[0] = tempMemFloat[0], out[1] = tempMemFloat[1], out[2] = tempMemFloat[2], out;
    }
    set static(b2) {
      this.engine.wasm._wl_physx_component_set_static(this._id, b2);
    }
    get static() {
      return !!this.engine.wasm._wl_physx_component_get_static(this._id);
    }
    get translationOffset() {
      return this.getTranslationOffset();
    }
    set translationOffset(offset2) {
      this.engine.wasm._wl_physx_component_set_offsetTranslation(this._id, offset2[0], offset2[1], offset2[2]);
    }
    get rotationOffset() {
      return this.getRotationOffset();
    }
    set rotationOffset(offset2) {
      this.engine.wasm._wl_physx_component_set_offsetRotation(this._id, offset2[0], offset2[1], offset2[2], offset2[3]);
    }
    set kinematic(b2) {
      this.engine.wasm._wl_physx_component_set_kinematic(this._id, b2);
    }
    get kinematic() {
      return !!this.engine.wasm._wl_physx_component_get_kinematic(this._id);
    }
    set gravity(b2) {
      this.engine.wasm._wl_physx_component_set_gravity(this._id, b2);
    }
    get gravity() {
      return !!this.engine.wasm._wl_physx_component_get_gravity(this._id);
    }
    set simulate(b2) {
      this.engine.wasm._wl_physx_component_set_simulate(this._id, b2);
    }
    get simulate() {
      return !!this.engine.wasm._wl_physx_component_get_simulate(this._id);
    }
    set allowSimulation(b2) {
      this.engine.wasm._wl_physx_component_set_allowSimulation(this._id, b2);
    }
    get allowSimulation() {
      return !!this.engine.wasm._wl_physx_component_get_allowSimulation(this._id);
    }
    set allowQuery(b2) {
      this.engine.wasm._wl_physx_component_set_allowQuery(this._id, b2);
    }
    get allowQuery() {
      return !!this.engine.wasm._wl_physx_component_get_allowQuery(this._id);
    }
    set trigger(b2) {
      this.engine.wasm._wl_physx_component_set_trigger(this._id, b2);
    }
    get trigger() {
      return !!this.engine.wasm._wl_physx_component_get_trigger(this._id);
    }
    set visualize(b2) {
      this.engine.wasm._wl_physx_component_set_visualize(this._id, b2);
    }
    get visualize() {
      return !!this.engine.wasm._wl_physx_component_get_visualize(this._id);
    }
    set shape(s) {
      this.engine.wasm._wl_physx_component_set_shape(this._id, s);
    }
    get shape() {
      return this.engine.wasm._wl_physx_component_get_shape(this._id);
    }
    set shapeData(d2) {
      d2 == null || !isMeshShape(this.shape) || this.engine.wasm._wl_physx_component_set_shape_data(this._id, d2.index);
    }
    get shapeData() {
      return isMeshShape(this.shape) ? { index: this.engine.wasm._wl_physx_component_get_shape_data(this._id) } : null;
    }
    set extents(e2) {
      this.extents.set(e2);
    }
    get extents() {
      let wasm = this.engine.wasm, ptr = wasm._wl_physx_component_get_extents(this._id);
      return new Float32Array(wasm.HEAPF32.buffer, ptr, 3);
    }
    get staticFriction() {
      return this.engine.wasm._wl_physx_component_get_staticFriction(this._id);
    }
    set staticFriction(v2) {
      this.engine.wasm._wl_physx_component_set_staticFriction(this._id, v2);
    }
    get dynamicFriction() {
      return this.engine.wasm._wl_physx_component_get_dynamicFriction(this._id);
    }
    set dynamicFriction(v2) {
      this.engine.wasm._wl_physx_component_set_dynamicFriction(this._id, v2);
    }
    get bounciness() {
      return this.engine.wasm._wl_physx_component_get_bounciness(this._id);
    }
    set bounciness(v2) {
      this.engine.wasm._wl_physx_component_set_bounciness(this._id, v2);
    }
    get linearDamping() {
      return this.engine.wasm._wl_physx_component_get_linearDamping(this._id);
    }
    set linearDamping(v2) {
      this.engine.wasm._wl_physx_component_set_linearDamping(this._id, v2);
    }
    get angularDamping() {
      return this.engine.wasm._wl_physx_component_get_angularDamping(this._id);
    }
    set angularDamping(v2) {
      this.engine.wasm._wl_physx_component_set_angularDamping(this._id, v2);
    }
    set linearVelocity(v2) {
      this.engine.wasm._wl_physx_component_set_linearVelocity(this._id, v2[0], v2[1], v2[2]);
    }
    get linearVelocity() {
      let wasm = this.engine.wasm;
      return wasm._wl_physx_component_get_linearVelocity(this._id, wasm._tempMem), new Float32Array(wasm.HEAPF32.buffer, wasm._tempMem, 3);
    }
    set angularVelocity(v2) {
      this.engine.wasm._wl_physx_component_set_angularVelocity(this._id, v2[0], v2[1], v2[2]);
    }
    get angularVelocity() {
      let wasm = this.engine.wasm;
      return wasm._wl_physx_component_get_angularVelocity(this._id, wasm._tempMem), new Float32Array(wasm.HEAPF32.buffer, wasm._tempMem, 3);
    }
    set groupsMask(flags) {
      this.engine.wasm._wl_physx_component_set_groupsMask(this._id, flags);
    }
    get groupsMask() {
      return this.engine.wasm._wl_physx_component_get_groupsMask(this._id);
    }
    set blocksMask(flags) {
      this.engine.wasm._wl_physx_component_set_blocksMask(this._id, flags);
    }
    get blocksMask() {
      return this.engine.wasm._wl_physx_component_get_blocksMask(this._id);
    }
    set linearLockAxis(lock) {
      this.engine.wasm._wl_physx_component_set_linearLockAxis(this._id, lock);
    }
    get linearLockAxis() {
      return this.engine.wasm._wl_physx_component_get_linearLockAxis(this._id);
    }
    set angularLockAxis(lock) {
      this.engine.wasm._wl_physx_component_set_angularLockAxis(this._id, lock);
    }
    get angularLockAxis() {
      return this.engine.wasm._wl_physx_component_get_angularLockAxis(this._id);
    }
    set mass(m2) {
      this.engine.wasm._wl_physx_component_set_mass(this._id, m2);
    }
    get mass() {
      return this.engine.wasm._wl_physx_component_get_mass(this._id);
    }
    set massSpaceInertiaTensor(v2) {
      this.engine.wasm._wl_physx_component_set_massSpaceInertiaTensor(this._id, v2[0], v2[1], v2[2]);
    }
    set massSpaceInteriaTensor(v2) {
      this.massSpaceInertiaTensor = v2;
    }
    set sleepOnActivate(flag) {
      this.engine.wasm._wl_physx_component_set_sleepOnActivate(this._id, flag);
    }
    get sleepOnActivate() {
      return !!this.engine.wasm._wl_physx_component_get_sleepOnActivate(this._id);
    }
    addForce(f2, m2 = 0, localForce = false, p2, local = false) {
      let wasm = this.engine.wasm;
      if (!p2) {
        wasm._wl_physx_component_addForce(this._id, f2[0], f2[1], f2[2], m2, localForce);
        return;
      }
      wasm._wl_physx_component_addForceAt(this._id, f2[0], f2[1], f2[2], m2, localForce, p2[0], p2[1], p2[2], local);
    }
    addTorque(f2, m2 = 0) {
      this.engine.wasm._wl_physx_component_addTorque(this._id, f2[0], f2[1], f2[2], m2);
    }
    onCollision(callback) {
      return this.onCollisionWith(this, callback);
    }
    onCollisionWith(otherComp, callback) {
      let callbacks = this.scene._pxCallbacks;
      return callbacks.has(this._id) || callbacks.set(this._id, []), callbacks.get(this._id).push(callback), this.engine.wasm._wl_physx_component_addCallback(this._id, otherComp._id);
    }
    removeCollisionCallback(callbackId) {
      let r2 = this.engine.wasm._wl_physx_component_removeCallback(this._id, callbackId), callbacks = this.scene._pxCallbacks;
      r2 && callbacks.get(this._id).splice(-r2);
    }
  }, __publicField(_a11, "TypeName", "physx"), _a11);
  __decorateClass2([nativeProperty()], PhysXComponent.prototype, "static", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "translationOffset", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "rotationOffset", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "kinematic", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "gravity", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "simulate", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "allowSimulation", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "allowQuery", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "trigger", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "visualize", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "shape", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "shapeData", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "extents", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "staticFriction", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "dynamicFriction", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "bounciness", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "linearDamping", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "angularDamping", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "linearVelocity", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "angularVelocity", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "groupsMask", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "blocksMask", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "linearLockAxis", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "angularLockAxis", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "mass", 1), __decorateClass2([nativeProperty()], PhysXComponent.prototype, "sleepOnActivate", 1);
  var MeshIndexType = ((MeshIndexType2) => (MeshIndexType2[MeshIndexType2.UnsignedByte = 1] = "UnsignedByte", MeshIndexType2[MeshIndexType2.UnsignedShort = 2] = "UnsignedShort", MeshIndexType2[MeshIndexType2.UnsignedInt = 4] = "UnsignedInt", MeshIndexType2))(MeshIndexType || {});
  var MeshSkinningType = ((MeshSkinningType2) => (MeshSkinningType2[MeshSkinningType2.None = 0] = "None", MeshSkinningType2[MeshSkinningType2.FourJoints = 1] = "FourJoints", MeshSkinningType2[MeshSkinningType2.EightJoints = 2] = "EightJoints", MeshSkinningType2))(MeshSkinningType || {});
  var Mesh = class extends Resource {
    static getResourceType() {
      return 2;
    }
    constructor(engine, params) {
      if (!isNumber(params)) {
        let mesh = engine.meshes.create(params);
        return super(engine, mesh._index), mesh;
      }
      super(engine, params);
    }
    get vertexCount() {
      return this.engine.wasm._wl_mesh_get_vertexCount(this._id);
    }
    get indexData() {
      let wasm = this.engine.wasm, tempMem = wasm._tempMem, ptr = wasm._wl_mesh_get_indexData(this._id, tempMem, tempMem + 4);
      if (ptr === null)
        return null;
      let indexCount = wasm.HEAPU32[tempMem / 4];
      switch (wasm.HEAPU32[tempMem / 4 + 1]) {
        case 1:
          return new Uint8Array(wasm.HEAPU8.buffer, ptr, indexCount);
        case 2:
          return new Uint16Array(wasm.HEAPU16.buffer, ptr, indexCount);
        case 4:
          return new Uint32Array(wasm.HEAPU32.buffer, ptr, indexCount);
      }
      return null;
    }
    update() {
      this.engine.wasm._wl_mesh_update(this._id);
    }
    getBoundingSphere(out = new Float32Array(4)) {
      let wasm = this.engine.wasm;
      return this.engine.wasm._wl_mesh_get_boundingSphere(this._id, wasm._tempMem), out[0] = wasm._tempMemFloat[0], out[1] = wasm._tempMemFloat[1], out[2] = wasm._tempMemFloat[2], out[3] = wasm._tempMemFloat[3], out;
    }
    attribute(attr) {
      if (typeof attr != "number")
        throw new TypeError("Expected number, but got " + typeof attr);
      let wasm = this.engine.wasm, tempMemUint32 = wasm._tempMemUint32;
      if (wasm._wl_mesh_get_attribute(this._id, attr, wasm._tempMem), tempMemUint32[0] == 255)
        return null;
      let arraySize = tempMemUint32[5];
      return new AttributeAccessor(this.engine, { attribute: tempMemUint32[0], offset: tempMemUint32[1], stride: tempMemUint32[2], formatSize: tempMemUint32[3], componentCount: tempMemUint32[4], arraySize: arraySize || 1, length: this.vertexCount, bufferType: attr !== 5 ? Float32Array : Uint16Array });
    }
    destroy() {
      this.engine.wasm._wl_mesh_destroy(this._id), this.engine.meshes._destroy(this);
    }
    toString() {
      return this.isDestroyed ? "Mesh(destroyed)" : `Mesh(${this._index})`;
    }
  };
  var AttributeAccessor = class {
    length = 0;
    _engine;
    _attribute = -1;
    _offset = 0;
    _stride = 0;
    _formatSize = 0;
    _componentCount = 0;
    _arraySize = 1;
    _bufferType;
    _tempBufferGetter;
    constructor(engine, options) {
      this._engine = engine, this._attribute = options.attribute, this._offset = options.offset, this._stride = options.stride, this._formatSize = options.formatSize, this._componentCount = options.componentCount, this._arraySize = options.arraySize, this._bufferType = options.bufferType, this.length = options.length;
      let wasm = this._engine.wasm;
      this._tempBufferGetter = this._bufferType === Float32Array ? wasm.getTempBufferF32.bind(wasm) : wasm.getTempBufferU16.bind(wasm);
    }
    createArray(count = 1) {
      return count = count > this.length ? this.length : count, new this._bufferType(count * this._componentCount * this._arraySize);
    }
    get(index, out = this.createArray()) {
      if (out.length % this._componentCount !== 0)
        throw new Error(`out.length, ${out.length} is not a multiple of the attribute vector components, ${this._componentCount}`);
      let componentCount = this._componentCount * this._arraySize, len5 = Math.min(out.length, componentCount * this.length), dest = this._tempBufferGetter(len5), elementSize = this._bufferType.BYTES_PER_ELEMENT, destSize = elementSize * len5, srcFormatSize = this._formatSize * this._arraySize, destFormatSize = this._componentCount * elementSize * this._arraySize;
      this.engine.wasm._wl_mesh_get_attribute_values(this._attribute, srcFormatSize, this._offset + index * this._stride, this._stride, destFormatSize, dest.byteOffset, destSize);
      for (let i2 = 0; i2 < len5; ++i2)
        out[i2] = dest[i2];
      return out;
    }
    set(i2, v2) {
      if (v2.length % this._componentCount !== 0)
        throw new Error(`out.length, ${v2.length} is not a multiple of the attribute vector components, ${this._componentCount}`);
      let componentCount = this._componentCount * this._arraySize, len5 = Math.min(v2.length, componentCount * this.length), elementSize = this._bufferType.BYTES_PER_ELEMENT, srcSize = elementSize * len5, srcFormatSize = componentCount * elementSize, destFormatSize = this._formatSize * this._arraySize, wasm = this.engine.wasm;
      if (v2.buffer != wasm.HEAPU8.buffer) {
        let dest = this._tempBufferGetter(len5);
        dest.set(v2), v2 = dest;
      }
      return wasm._wl_mesh_set_attribute_values(this._attribute, srcFormatSize, v2.byteOffset, srcSize, destFormatSize, this._offset + i2 * this._stride, this._stride), this;
    }
    get engine() {
      return this._engine;
    }
  };
  var AnimationGraph = class extends SceneResource {
    setPlaybackSpeed(samplerIndex, speed) {
      this.engine.wasm._wl_animationGraph_sampler_set_playbackSpeed(this._id, samplerIndex, speed);
    }
    toString() {
      return this.isDestroyed ? "AnimationGraph(destroyed)" : `AnimationGraph(${this._index})`;
    }
  };
  var version = "1.6.1";
  var matches = version.match(/([0-9]+).([0-9]+).([0-9]+)(?:-rc.([0-9]+))?/);
  (!matches || matches.length < 4) && console.error(`Invalid version '${version}'. Expected: major.minor.patch[-rc.x]`);
  var APIVersion = { major: Number.parseInt(matches[1]), minor: Number.parseInt(matches[2]), patch: Number.parseInt(matches[3]), rc: matches[4] !== void 0 ? Number.parseInt(matches[4]) : 0 };
  var MaterialParamType = ((MaterialParamType2) => (MaterialParamType2[MaterialParamType2.UnsignedInt = 0] = "UnsignedInt", MaterialParamType2[MaterialParamType2.Int = 1] = "Int", MaterialParamType2[MaterialParamType2.HalfFloat = 2] = "HalfFloat", MaterialParamType2[MaterialParamType2.Float = 3] = "Float", MaterialParamType2[MaterialParamType2.Sampler = 4] = "Sampler", MaterialParamType2[MaterialParamType2.Font = 5] = "Font", MaterialParamType2))(MaterialParamType || {});
  var SceneType = ((SceneType2) => (SceneType2[SceneType2.Prefab = 0] = "Prefab", SceneType2[SceneType2.Main = 1] = "Main", SceneType2[SceneType2.Dependency = 2] = "Dependency", SceneType2))(SceneType || {});
  var DestroyedPrefabInstance = createDestroyedProxy2("prefab/scene");
  function assert(bit) {
    if (bit >= 32)
      throw new Error(`BitSet.enable(): Value ${bit} is over 31`);
  }
  var BitSet = class {
    _bits = 0;
    enable(...bits) {
      for (let bit of bits)
        assert(bit), this._bits |= 1 << bit >>> 0;
      return this;
    }
    enableAll() {
      return this._bits = -1, this;
    }
    disable(...bits) {
      for (let bit of bits)
        assert(bit), this._bits &= ~(1 << bit >>> 0);
      return this;
    }
    disableAll() {
      return this._bits = 0, this;
    }
    enabled(bit) {
      return !!(this._bits & 1 << bit >>> 0);
    }
  };
  var LogLevel = ((LogLevel2) => (LogLevel2[LogLevel2.Info = 0] = "Info", LogLevel2[LogLevel2.Warn = 1] = "Warn", LogLevel2[LogLevel2.Error = 2] = "Error", LogLevel2))(LogLevel || {});
  var Logger = class {
    levels = new BitSet();
    tags = new BitSet().enableAll();
    onLog = new Emitter();
    constructor(...levels) {
      this.levels.enable(...levels);
    }
    info(tag, ...msg) {
      return this.levels.enabled(0) && this.tags.enabled(tag) && console.log(...msg), this.onLog.notify(0, msg, tag), this;
    }
    warn(tag, ...msg) {
      return this.levels.enabled(1) && this.tags.enabled(tag) && console.warn(...msg), this.onLog.notify(1, msg, tag), this;
    }
    error(tag, ...msg) {
      return this.levels.enabled(2) && this.tags.enabled(tag) && console.error(...msg), this.onLog.notify(2, msg, tag), this;
    }
  };
  var WASM = class {
    wasm = null;
    canvas = null;
    preinitializedWebGPUDevice = null;
    UTF8ViewToString;
    _log = new Logger();
    _deactivate_component_on_error = false;
    _tempMem = null;
    _tempMemSize = 0;
    _tempMemFloat = null;
    _tempMemInt = null;
    _tempMemUint8 = null;
    _tempMemUint32 = null;
    _tempMemUint16 = null;
    _loadingScreen = null;
    _sceneLoadedCallback = [];
    _images = [null];
    _imageSources = [null];
    _components = null;
    _componentTypes = [];
    _componentTypeIndices = {};
    _engine = null;
    _withPhysX = false;
    _utf8Decoder = new TextDecoder("utf8");
    _brokenComponentIndex = 0;
    constructor(threads2) {
      threads2 ? this.UTF8ViewToString = (s, e2) => s ? this._utf8Decoder.decode(this.HEAPU8.slice(s, e2)) : "" : this.UTF8ViewToString = (s, e2) => s ? this._utf8Decoder.decode(this.HEAPU8.subarray(s, e2)) : "", this._brokenComponentIndex = this._registerComponent(BrokenComponent);
    }
    get runtimeVersion() {
      let tempBuf = this._malloc(8), tempVersion = new Uint16Array(this.HEAP8.buffer, tempBuf, 4);
      this._wl_runtime_version(tempBuf);
      let version2 = { major: tempVersion[0], minor: tempVersion[1], patch: tempVersion[2], rc: tempVersion[3] };
      return this._free(tempBuf), version2;
    }
    reset() {
      this._wl_reset(), this._components = null, this._images.length = 1, this._imageSources.length = 1, this.allocateTempMemory(1024), this._componentTypes = [], this._componentTypeIndices = {}, this._brokenComponentIndex = this._registerComponent(BrokenComponent);
    }
    isRegistered(type) {
      return type in this._componentTypeIndices;
    }
    _registerComponentLegacy(typeName, params, object) {
      let ctor = class extends Component3 {
      };
      return ctor.TypeName = typeName, ctor.Properties = params, Object.assign(ctor.prototype, object), this._registerComponent(ctor);
    }
    _registerComponent(ctor) {
      if (!ctor.TypeName)
        throw new Error("no name provided for component.");
      if (!ctor.prototype._triggerInit)
        throw new Error(`registerComponent(): Component ${ctor.TypeName} must extend Component`);
      setupComponentClass(ctor);
      let typeIndex = ctor.TypeName in this._componentTypeIndices ? this._componentTypeIndices[ctor.TypeName] : this._componentTypes.length;
      return this._componentTypes[typeIndex] = ctor, this._componentTypeIndices[ctor.TypeName] = typeIndex, ctor === BrokenComponent || (this._log.info(0, "Registered component", ctor.TypeName, `(class ${ctor.name})`, "with index", typeIndex), ctor.onRegister && ctor.onRegister(this._engine)), typeIndex;
    }
    allocateTempMemory(size) {
      this._log.info(0, "Allocating temp mem:", size), this._tempMemSize = size, this._tempMem && this._free(this._tempMem), this._tempMem = this._malloc(this._tempMemSize), this.updateTempMemory();
    }
    requireTempMem(size) {
      this._tempMemSize >= size || this.allocateTempMemory(Math.ceil(size / 1024) * 1024);
    }
    updateTempMemory() {
      this._tempMemFloat = new Float32Array(this.HEAP8.buffer, this._tempMem, this._tempMemSize >> 2), this._tempMemInt = new Int32Array(this.HEAP8.buffer, this._tempMem, this._tempMemSize >> 2), this._tempMemUint32 = new Uint32Array(this.HEAP8.buffer, this._tempMem, this._tempMemSize >> 2), this._tempMemUint16 = new Uint16Array(this.HEAP8.buffer, this._tempMem, this._tempMemSize >> 1), this._tempMemUint8 = new Uint8Array(this.HEAP8.buffer, this._tempMem, this._tempMemSize);
    }
    getTempBufferU8(count) {
      return this.requireTempMem(count), this._tempMemUint8;
    }
    getTempBufferU16(count) {
      return this.requireTempMem(count * 2), this._tempMemUint16;
    }
    getTempBufferU32(count) {
      return this.requireTempMem(count * 4), this._tempMemUint32;
    }
    getTempBufferI32(count) {
      return this.requireTempMem(count * 4), this._tempMemInt;
    }
    getTempBufferF32(count) {
      return this.requireTempMem(count * 4), this._tempMemFloat;
    }
    tempUTF8(str6, byteOffset = 0) {
      let strLen = this.lengthBytesUTF8(str6) + 1;
      this.requireTempMem(strLen + byteOffset);
      let ptr = this._tempMem + byteOffset;
      return this.stringToUTF8(str6, ptr, strLen), ptr;
    }
    copyBufferToHeap(buffer) {
      let size = buffer.byteLength, ptr = this._malloc(size);
      return this.HEAPU8.set(new Uint8Array(buffer), ptr), ptr;
    }
    get withPhysX() {
      return this._withPhysX;
    }
    _setEngine(engine) {
      this._engine = engine;
    }
    _wljs_reload(filenamePtr) {
      let filename = filenamePtr ? this.UTF8ToString(filenamePtr) : null;
      this._engine._reloadRequest(filename);
    }
    _wljs_init(withPhysX) {
      this._withPhysX = withPhysX, this.allocateTempMemory(1024);
    }
    _wljs_scene_switch(index) {
      let scene = this._engine._scenes[index];
      this._components = scene?._jsComponents ?? null;
    }
    _wljs_destroy_image(index) {
      let img = this._images[index];
      img && (this._images[index] = null, img.src !== void 0 && (img.src = ""), img.onload !== void 0 && (img.onload = null), img.onerror !== void 0 && (img.onerror = null));
    }
    _wljs_objects_markDestroyed(sceneIndex, idsPtr, count) {
      let scene = this._engine._scenes[sceneIndex], start = idsPtr >>> 1;
      for (let i2 = 0; i2 < count; ++i2) {
        let id = this.HEAPU16[start + i2];
        scene._destroyObject(id);
      }
    }
    _wljs_scene_initialize(sceneIndex, idsPtr, idsEnd, paramDataPtr, paramDataEndPtr, offsetsPtr, offsetsEndPtr) {
      let cborEncoded = this.HEAPU8.subarray(paramDataPtr, paramDataEndPtr), offsets = this.HEAPU32.subarray(offsetsPtr >>> 2, offsetsEndPtr >>> 2), ids = this.HEAPU16.subarray(idsPtr >>> 1, idsEnd >>> 1), scene = this._engine._scenes[sceneIndex], components = scene._jsComponents, cbor = new CBORReader(cborEncoded), componentsCount = 0;
      {
        let typeInfo = cbor.readTypeInfo();
        if (getType(typeInfo) !== 0) {
          this._log.error(0, "Parameters data must be an array");
          return;
        }
        componentsCount = cbor.readArrayLength(typeInfo);
      }
      if (componentsCount !== ids.length) {
        this._log.error(0, `Parameters set for ${componentsCount} components, but expected ${ids.length}`);
        return;
      }
      let decoder = new ComponentPropertyDecoder(scene, offsets);
      for (let i2 = 0; i2 < componentsCount; ++i2) {
        let id = Component3._pack(sceneIndex, ids[i2]), index = this._wl_get_js_component_index_for_id(id), component = components[index];
        decoder.decode(cbor, component);
      }
    }
    _wljs_set_component_param_translation(scene, component, param, valuePtr, valueEndPtr) {
      let comp = this._engine._scenes[scene]._jsComponents[component], value = this.UTF8ViewToString(valuePtr, valueEndPtr), paramName = comp.constructor._propertyOrder[param];
      comp[paramName] = value;
    }
    _wljs_get_component_type_index(namePtr, nameEndPtr) {
      let typename = this.UTF8ViewToString(namePtr, nameEndPtr), index = this._componentTypeIndices[typename];
      return index === void 0 ? this._brokenComponentIndex : index;
    }
    _wljs_component_create(sceneIndex, index, id, type, object) {
      this._engine._scenes[sceneIndex]._createComponentJs(index, id, type, object);
    }
    _wljs_component_init(scene, component) {
      this._engine._scenes[scene]._jsComponents[component]._triggerInit();
    }
    _wljs_component_onActivate(component) {
      this._components[component]._triggerOnActivate();
    }
    _wljs_component_onDeactivate(component) {
      this._components[component]._triggerOnDeactivate();
    }
    _wljs_component_markDestroyed(sceneIndex, manager, componentId) {
      this._engine._scenes[sceneIndex]._destroyComponent(manager, componentId);
    }
    _wljs_swap(scene, a2, b2) {
      let components = this._engine._scenes[scene]._jsComponents, componentA = components[a2];
      components[a2] = components[b2], components[b2] = componentA;
    }
    _wljs_copy(srcSceneIndex, srcIndex, dstSceneIndex, dstIndex, offsetsPtr, copyInfoPtr) {
      let srcScene = this._engine._scenes[srcSceneIndex], destComp = this._engine._scenes[dstSceneIndex]._jsComponents[dstIndex], srcComp = srcScene._jsComponents[srcIndex];
      destComp._copy(srcComp, offsetsPtr, copyInfoPtr);
    }
    _wljs_scene_postUpdate(dt) {
      this._engine.scene._runUpdateJs(dt);
    }
    _wljs_trigger_animationEvent(componentId, namePtr, nameEndPtr) {
      let comp = this._engine.scene._components.wrapAnimation(componentId), nameStr = this.UTF8ViewToString(namePtr, nameEndPtr);
      comp.onEvent.notify(nameStr);
    }
    _wljs_renderer_onPreRenderDraw(pipelineId) {
      let pipeline = this._engine.pipelines.wrap(pipelineId);
      pipeline && pipeline.onPreRender.notify();
    }
    _wljs_renderer_onPostRenderDraw(pipelineId) {
      let pipeline = this._engine.pipelines.wrap(pipelineId);
      pipeline && pipeline.onPostRender.notify();
    }
  };
  function throwInvalidRuntime(version2) {
    return function() {
      throw new Error(`Feature added in version ${version2}.
	\u2192 Please use a Wonderland Engine editor version >= ${version2}`);
    };
  }
  var requireRuntime1_5_1 = throwInvalidRuntime("1.5.1");
  WASM.prototype._wl_pipeline_get_name = requireRuntime1_5_1;
  WASM.prototype._wl_pipeline_get_api_object = requireRuntime1_5_1;
  WASM.prototype._wl_pipeline_findByName = requireRuntime1_5_1;

  // node_modules/@sorskoot/wonderland-components/dist/components/flipbook.js
  var __decorate = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var DynamicTextureCache = class {
    _textures;
    _engine;
    constructor(engine) {
      this._textures = {};
      this._engine = engine;
    }
    loadTextures(url, columns, rows) {
      if (!this._textures.hasOwnProperty(url)) {
        this._textures[url] = new Promise((resolve, reject) => {
          const image = new Image();
          const textures = [];
          image.src = url;
          image.onload = () => {
            const canvas2 = document.createElement("canvas");
            const context = canvas2.getContext("2d");
            if (context == null) {
              reject("Could not get 2D context");
              return;
            }
            canvas2.width = image.width;
            canvas2.height = image.height;
            context.drawImage(image, 0, 0);
            const spriteWidth = image.width / columns;
            const spriteHeight = image.height / rows;
            for (let y2 = 0; y2 < rows; y2++) {
              for (let x2 = 0; x2 < columns; x2++) {
                const pc = this._copyPartOfCanvas(canvas2, x2 * spriteWidth, y2 * spriteHeight, spriteWidth, spriteHeight);
                const texturePc = this._engine.textures.create(pc);
                textures.push(texturePc);
              }
            }
            resolve(textures);
          };
          image.onerror = () => {
            reject(`Failed to load image from URL: ${url}`);
          };
        });
      }
      return this._textures[url];
    }
    _copyPartOfCanvas(canvas2, x2, y2, width, height) {
      const copy7 = document.createElement("canvas");
      copy7.width = width;
      copy7.height = height;
      const ctx2 = copy7.getContext("2d");
      if (ctx2) {
        ctx2.drawImage(canvas2, x2, y2, width, height, 0, 0, width, height);
      }
      return copy7;
    }
  };
  var textureCache;
  var Flipbook = class extends Component3 {
    /**
     * Base material to clone for each frame
     */
    base;
    /**
     * URL to the sprite sheet texture
     */
    url = "";
    /**
     * URL to the emissive sprite sheet texture (optional)
     */
    urlEmissive = "";
    /**
     * Number of columns in the sprite sheet
     */
    columns = 4;
    /**
     * Number of rows in the sprite sheet
     */
    rows = 4;
    /**
     * Animation speed in frames per second
     */
    speed = 8;
    _textures = [];
    _loaded = false;
    _index = 0;
    _previousIndex = -1;
    _meshComponent = null;
    _time = 0;
    init() {
      if (!textureCache) {
        textureCache = new DynamicTextureCache(this.engine);
      }
      const texturesPromises = [];
      texturesPromises.push(textureCache.loadTextures(this.url, this.columns, this.rows));
      if (this.urlEmissive) {
        texturesPromises.push(textureCache.loadTextures(this.urlEmissive, this.columns, this.rows));
      }
      Promise.all(texturesPromises).then((tex) => {
        this._textures = [];
        if (this.urlEmissive) {
          for (let i2 = 0; i2 < tex[0].length; i2++) {
            this._textures.push(this._createMaterial(this.base, tex[0][i2], tex[1][i2]));
          }
        } else {
          for (let i2 = 0; i2 < tex[0].length; i2++) {
            this._textures.push(this._createMaterial(this.base, tex[0][i2]));
          }
        }
        this._loaded = true;
        this._index = Math.floor(Math.random() * this._textures.length);
      }).catch((error) => {
        console.error("Flipbook: Failed to load textures", error);
      });
    }
    _createMaterial(base, texture, emissiveTexture = null) {
      const mat = base.clone();
      if (!mat) {
        throw new Error("Flipbook: Could not clone material");
      }
      if (mat.pipeline == "Flat Opaque Textured" || mat.pipeline.startsWith("FlatSorskoot")) {
        const flatMat = mat;
        flatMat.flatTexture = texture;
        if (mat.pipeline == "FlatSorskoot Emissive") {
          if (emissiveTexture) {
            flatMat.emissiveTexture = emissiveTexture;
          }
        }
      } else {
        console.error(`Flipbook: Pipeline ${mat.pipeline} not supported by flipbook`);
      }
      return mat;
    }
    start() {
      if (!this.url) {
        throw new Error("Flipbook: URL property is required for the sprite sheet");
      }
      if (!this.base) {
        throw new Error("Flipbook: Base material is required");
      }
      this._meshComponent = this.object.getComponent(MeshComponent);
      if (!this._meshComponent) {
        throw new Error("Flipbook: MeshComponent is required on the same object");
      }
      this._time = Math.random() * this.speed;
    }
    update(dt) {
      if (!this._loaded) {
        return;
      }
      this._time += dt * this.speed;
      this._index = Math.floor(this._time) % this._textures.length;
      if (this._textures.length > 0 && this._previousIndex != this._index && this._meshComponent) {
        this._previousIndex = this._index;
        this._meshComponent.material = this._textures[this._index];
      }
    }
  };
  __publicField(Flipbook, "TypeName", "flipbook");
  __decorate([
    property.material({ required: true })
  ], Flipbook.prototype, "base", void 0);
  __decorate([
    property.string("")
  ], Flipbook.prototype, "url", void 0);
  __decorate([
    property.string("")
  ], Flipbook.prototype, "urlEmissive", void 0);
  __decorate([
    property.int(4)
  ], Flipbook.prototype, "columns", void 0);
  __decorate([
    property.int(4)
  ], Flipbook.prototype, "rows", void 0);
  __decorate([
    property.float(8)
  ], Flipbook.prototype, "speed", void 0);

  // node_modules/@sorskoot/wonderland-components/dist/components/shootBase.js
  var __decorate2 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var handedness = ["left", "right"];
  var ShootBase = class extends Component3 {
    haptics = true;
    handedness = 0;
    /** The session the select listener is attached to */
    _session = null;
    /**
     * True while a `select` listener is attached to the current XR session.
     * @deprecated Read-only status derived from the bound session; it can no longer be set.
     */
    get initialized() {
      return this._session !== null;
    }
    start() {
      this.engine.onXRSessionStart.add(this._onSessionStart);
      this.engine.onXRSessionEnd.add(this._onSessionEnd);
    }
    onDestroy() {
      this.engine.onXRSessionStart.remove(this._onSessionStart);
      this.engine.onXRSessionEnd.remove(this._onSessionEnd);
      this._unbind();
    }
    pulse(gamepad) {
      const actuator = gamepad?.hapticActuators?.[0];
      if (!actuator) {
        return;
      }
      actuator.pulse(1, 100);
    }
    shoot(transform, rotation) {
    }
    _onSessionStart = (session) => {
      if (this._session === session) {
        return;
      }
      this._unbind();
      session.addEventListener("select", this._onSelect);
      this._session = session;
    };
    _onSessionEnd = () => {
      this._unbind();
    };
    _onSelect = (e2) => {
      if (this.isDestroyed || !this.active) {
        return;
      }
      if (e2.inputSource.handedness !== handedness[this.handedness]) {
        return;
      }
      if (this.haptics) {
        this.pulse(e2.inputSource.gamepad);
      }
      this.shoot(this.object.getPositionWorld(), this.object.getRotationWorld());
    };
    _unbind() {
      this._session?.removeEventListener("select", this._onSelect);
      this._session = null;
    }
  };
  __publicField(ShootBase, "TypeName", "shoot-base");
  __decorate2([
    property.bool(true)
  ], ShootBase.prototype, "haptics", void 0);
  __decorate2([
    property.enum(["Left", "Right"])
  ], ShootBase.prototype, "handedness", void 0);

  // node_modules/gl-matrix/esm/common.js
  var EPSILON = 1e-6;
  var ARRAY_TYPE = typeof Float32Array !== "undefined" ? Float32Array : Array;
  var RANDOM = Math.random;
  var ANGLE_ORDER = "zyx";
  function round(a2) {
    if (a2 >= 0)
      return Math.round(a2);
    return a2 % 0.5 === 0 ? Math.floor(a2) : Math.round(a2);
  }
  var degree = Math.PI / 180;
  var radian = 180 / Math.PI;

  // node_modules/gl-matrix/esm/mat3.js
  function create() {
    var out = new ARRAY_TYPE(9);
    if (ARRAY_TYPE != Float32Array) {
      out[1] = 0;
      out[2] = 0;
      out[3] = 0;
      out[5] = 0;
      out[6] = 0;
      out[7] = 0;
    }
    out[0] = 1;
    out[4] = 1;
    out[8] = 1;
    return out;
  }

  // node_modules/gl-matrix/esm/mat4.js
  var mat4_exports = {};
  __export(mat4_exports, {
    add: () => add,
    adjoint: () => adjoint,
    clone: () => clone,
    copy: () => copy,
    create: () => create2,
    decompose: () => decompose,
    determinant: () => determinant,
    equals: () => equals,
    exactEquals: () => exactEquals,
    frob: () => frob,
    fromQuat: () => fromQuat,
    fromQuat2: () => fromQuat2,
    fromRotation: () => fromRotation,
    fromRotationTranslation: () => fromRotationTranslation,
    fromRotationTranslationScale: () => fromRotationTranslationScale,
    fromRotationTranslationScaleOrigin: () => fromRotationTranslationScaleOrigin,
    fromScaling: () => fromScaling,
    fromTranslation: () => fromTranslation,
    fromValues: () => fromValues,
    fromXRotation: () => fromXRotation,
    fromYRotation: () => fromYRotation,
    fromZRotation: () => fromZRotation,
    frustum: () => frustum,
    getRotation: () => getRotation,
    getScaling: () => getScaling,
    getTranslation: () => getTranslation,
    identity: () => identity,
    invert: () => invert,
    lookAt: () => lookAt,
    mul: () => mul,
    multiply: () => multiply,
    multiplyScalar: () => multiplyScalar,
    multiplyScalarAndAdd: () => multiplyScalarAndAdd,
    ortho: () => ortho,
    orthoNO: () => orthoNO,
    orthoZO: () => orthoZO,
    perspective: () => perspective,
    perspectiveFromFieldOfView: () => perspectiveFromFieldOfView,
    perspectiveNO: () => perspectiveNO,
    perspectiveZO: () => perspectiveZO,
    rotate: () => rotate,
    rotateX: () => rotateX,
    rotateY: () => rotateY,
    rotateZ: () => rotateZ,
    scale: () => scale,
    set: () => set,
    str: () => str,
    sub: () => sub,
    subtract: () => subtract,
    targetTo: () => targetTo,
    translate: () => translate,
    transpose: () => transpose
  });
  function create2() {
    var out = new ARRAY_TYPE(16);
    if (ARRAY_TYPE != Float32Array) {
      out[1] = 0;
      out[2] = 0;
      out[3] = 0;
      out[4] = 0;
      out[6] = 0;
      out[7] = 0;
      out[8] = 0;
      out[9] = 0;
      out[11] = 0;
      out[12] = 0;
      out[13] = 0;
      out[14] = 0;
    }
    out[0] = 1;
    out[5] = 1;
    out[10] = 1;
    out[15] = 1;
    return out;
  }
  function clone(a2) {
    var out = new ARRAY_TYPE(16);
    out[0] = a2[0];
    out[1] = a2[1];
    out[2] = a2[2];
    out[3] = a2[3];
    out[4] = a2[4];
    out[5] = a2[5];
    out[6] = a2[6];
    out[7] = a2[7];
    out[8] = a2[8];
    out[9] = a2[9];
    out[10] = a2[10];
    out[11] = a2[11];
    out[12] = a2[12];
    out[13] = a2[13];
    out[14] = a2[14];
    out[15] = a2[15];
    return out;
  }
  function copy(out, a2) {
    out[0] = a2[0];
    out[1] = a2[1];
    out[2] = a2[2];
    out[3] = a2[3];
    out[4] = a2[4];
    out[5] = a2[5];
    out[6] = a2[6];
    out[7] = a2[7];
    out[8] = a2[8];
    out[9] = a2[9];
    out[10] = a2[10];
    out[11] = a2[11];
    out[12] = a2[12];
    out[13] = a2[13];
    out[14] = a2[14];
    out[15] = a2[15];
    return out;
  }
  function fromValues(m00, m01, m02, m03, m10, m11, m12, m13, m20, m21, m22, m23, m30, m31, m32, m33) {
    var out = new ARRAY_TYPE(16);
    out[0] = m00;
    out[1] = m01;
    out[2] = m02;
    out[3] = m03;
    out[4] = m10;
    out[5] = m11;
    out[6] = m12;
    out[7] = m13;
    out[8] = m20;
    out[9] = m21;
    out[10] = m22;
    out[11] = m23;
    out[12] = m30;
    out[13] = m31;
    out[14] = m32;
    out[15] = m33;
    return out;
  }
  function set(out, m00, m01, m02, m03, m10, m11, m12, m13, m20, m21, m22, m23, m30, m31, m32, m33) {
    out[0] = m00;
    out[1] = m01;
    out[2] = m02;
    out[3] = m03;
    out[4] = m10;
    out[5] = m11;
    out[6] = m12;
    out[7] = m13;
    out[8] = m20;
    out[9] = m21;
    out[10] = m22;
    out[11] = m23;
    out[12] = m30;
    out[13] = m31;
    out[14] = m32;
    out[15] = m33;
    return out;
  }
  function identity(out) {
    out[0] = 1;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = 1;
    out[6] = 0;
    out[7] = 0;
    out[8] = 0;
    out[9] = 0;
    out[10] = 1;
    out[11] = 0;
    out[12] = 0;
    out[13] = 0;
    out[14] = 0;
    out[15] = 1;
    return out;
  }
  function transpose(out, a2) {
    if (out === a2) {
      var a01 = a2[1], a02 = a2[2], a03 = a2[3];
      var a12 = a2[6], a13 = a2[7];
      var a23 = a2[11];
      out[1] = a2[4];
      out[2] = a2[8];
      out[3] = a2[12];
      out[4] = a01;
      out[6] = a2[9];
      out[7] = a2[13];
      out[8] = a02;
      out[9] = a12;
      out[11] = a2[14];
      out[12] = a03;
      out[13] = a13;
      out[14] = a23;
    } else {
      out[0] = a2[0];
      out[1] = a2[4];
      out[2] = a2[8];
      out[3] = a2[12];
      out[4] = a2[1];
      out[5] = a2[5];
      out[6] = a2[9];
      out[7] = a2[13];
      out[8] = a2[2];
      out[9] = a2[6];
      out[10] = a2[10];
      out[11] = a2[14];
      out[12] = a2[3];
      out[13] = a2[7];
      out[14] = a2[11];
      out[15] = a2[15];
    }
    return out;
  }
  function invert(out, a2) {
    var a00 = a2[0], a01 = a2[1], a02 = a2[2], a03 = a2[3];
    var a10 = a2[4], a11 = a2[5], a12 = a2[6], a13 = a2[7];
    var a20 = a2[8], a21 = a2[9], a22 = a2[10], a23 = a2[11];
    var a30 = a2[12], a31 = a2[13], a32 = a2[14], a33 = a2[15];
    var b00 = a00 * a11 - a01 * a10;
    var b01 = a00 * a12 - a02 * a10;
    var b02 = a00 * a13 - a03 * a10;
    var b03 = a01 * a12 - a02 * a11;
    var b04 = a01 * a13 - a03 * a11;
    var b05 = a02 * a13 - a03 * a12;
    var b06 = a20 * a31 - a21 * a30;
    var b07 = a20 * a32 - a22 * a30;
    var b08 = a20 * a33 - a23 * a30;
    var b09 = a21 * a32 - a22 * a31;
    var b10 = a21 * a33 - a23 * a31;
    var b11 = a22 * a33 - a23 * a32;
    var det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
    if (!det) {
      return null;
    }
    det = 1 / det;
    out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
    out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
    out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
    out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
    out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
    out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
    out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
    out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
    out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det;
    out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
    out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
    out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
    out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;
    out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
    out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;
    out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
    return out;
  }
  function adjoint(out, a2) {
    var a00 = a2[0], a01 = a2[1], a02 = a2[2], a03 = a2[3];
    var a10 = a2[4], a11 = a2[5], a12 = a2[6], a13 = a2[7];
    var a20 = a2[8], a21 = a2[9], a22 = a2[10], a23 = a2[11];
    var a30 = a2[12], a31 = a2[13], a32 = a2[14], a33 = a2[15];
    var b00 = a00 * a11 - a01 * a10;
    var b01 = a00 * a12 - a02 * a10;
    var b02 = a00 * a13 - a03 * a10;
    var b03 = a01 * a12 - a02 * a11;
    var b04 = a01 * a13 - a03 * a11;
    var b05 = a02 * a13 - a03 * a12;
    var b06 = a20 * a31 - a21 * a30;
    var b07 = a20 * a32 - a22 * a30;
    var b08 = a20 * a33 - a23 * a30;
    var b09 = a21 * a32 - a22 * a31;
    var b10 = a21 * a33 - a23 * a31;
    var b11 = a22 * a33 - a23 * a32;
    out[0] = a11 * b11 - a12 * b10 + a13 * b09;
    out[1] = a02 * b10 - a01 * b11 - a03 * b09;
    out[2] = a31 * b05 - a32 * b04 + a33 * b03;
    out[3] = a22 * b04 - a21 * b05 - a23 * b03;
    out[4] = a12 * b08 - a10 * b11 - a13 * b07;
    out[5] = a00 * b11 - a02 * b08 + a03 * b07;
    out[6] = a32 * b02 - a30 * b05 - a33 * b01;
    out[7] = a20 * b05 - a22 * b02 + a23 * b01;
    out[8] = a10 * b10 - a11 * b08 + a13 * b06;
    out[9] = a01 * b08 - a00 * b10 - a03 * b06;
    out[10] = a30 * b04 - a31 * b02 + a33 * b00;
    out[11] = a21 * b02 - a20 * b04 - a23 * b00;
    out[12] = a11 * b07 - a10 * b09 - a12 * b06;
    out[13] = a00 * b09 - a01 * b07 + a02 * b06;
    out[14] = a31 * b01 - a30 * b03 - a32 * b00;
    out[15] = a20 * b03 - a21 * b01 + a22 * b00;
    return out;
  }
  function determinant(a2) {
    var a00 = a2[0], a01 = a2[1], a02 = a2[2], a03 = a2[3];
    var a10 = a2[4], a11 = a2[5], a12 = a2[6], a13 = a2[7];
    var a20 = a2[8], a21 = a2[9], a22 = a2[10], a23 = a2[11];
    var a30 = a2[12], a31 = a2[13], a32 = a2[14], a33 = a2[15];
    var b0 = a00 * a11 - a01 * a10;
    var b1 = a00 * a12 - a02 * a10;
    var b2 = a01 * a12 - a02 * a11;
    var b3 = a20 * a31 - a21 * a30;
    var b4 = a20 * a32 - a22 * a30;
    var b5 = a21 * a32 - a22 * a31;
    var b6 = a00 * b5 - a01 * b4 + a02 * b3;
    var b7 = a10 * b5 - a11 * b4 + a12 * b3;
    var b8 = a20 * b2 - a21 * b1 + a22 * b0;
    var b9 = a30 * b2 - a31 * b1 + a32 * b0;
    return a13 * b6 - a03 * b7 + a33 * b8 - a23 * b9;
  }
  function multiply(out, a2, b2) {
    var a00 = a2[0], a01 = a2[1], a02 = a2[2], a03 = a2[3];
    var a10 = a2[4], a11 = a2[5], a12 = a2[6], a13 = a2[7];
    var a20 = a2[8], a21 = a2[9], a22 = a2[10], a23 = a2[11];
    var a30 = a2[12], a31 = a2[13], a32 = a2[14], a33 = a2[15];
    var b0 = b2[0], b1 = b2[1], b22 = b2[2], b3 = b2[3];
    out[0] = b0 * a00 + b1 * a10 + b22 * a20 + b3 * a30;
    out[1] = b0 * a01 + b1 * a11 + b22 * a21 + b3 * a31;
    out[2] = b0 * a02 + b1 * a12 + b22 * a22 + b3 * a32;
    out[3] = b0 * a03 + b1 * a13 + b22 * a23 + b3 * a33;
    b0 = b2[4];
    b1 = b2[5];
    b22 = b2[6];
    b3 = b2[7];
    out[4] = b0 * a00 + b1 * a10 + b22 * a20 + b3 * a30;
    out[5] = b0 * a01 + b1 * a11 + b22 * a21 + b3 * a31;
    out[6] = b0 * a02 + b1 * a12 + b22 * a22 + b3 * a32;
    out[7] = b0 * a03 + b1 * a13 + b22 * a23 + b3 * a33;
    b0 = b2[8];
    b1 = b2[9];
    b22 = b2[10];
    b3 = b2[11];
    out[8] = b0 * a00 + b1 * a10 + b22 * a20 + b3 * a30;
    out[9] = b0 * a01 + b1 * a11 + b22 * a21 + b3 * a31;
    out[10] = b0 * a02 + b1 * a12 + b22 * a22 + b3 * a32;
    out[11] = b0 * a03 + b1 * a13 + b22 * a23 + b3 * a33;
    b0 = b2[12];
    b1 = b2[13];
    b22 = b2[14];
    b3 = b2[15];
    out[12] = b0 * a00 + b1 * a10 + b22 * a20 + b3 * a30;
    out[13] = b0 * a01 + b1 * a11 + b22 * a21 + b3 * a31;
    out[14] = b0 * a02 + b1 * a12 + b22 * a22 + b3 * a32;
    out[15] = b0 * a03 + b1 * a13 + b22 * a23 + b3 * a33;
    return out;
  }
  function translate(out, a2, v2) {
    var x2 = v2[0], y2 = v2[1], z = v2[2];
    var a00, a01, a02, a03;
    var a10, a11, a12, a13;
    var a20, a21, a22, a23;
    if (a2 === out) {
      out[12] = a2[0] * x2 + a2[4] * y2 + a2[8] * z + a2[12];
      out[13] = a2[1] * x2 + a2[5] * y2 + a2[9] * z + a2[13];
      out[14] = a2[2] * x2 + a2[6] * y2 + a2[10] * z + a2[14];
      out[15] = a2[3] * x2 + a2[7] * y2 + a2[11] * z + a2[15];
    } else {
      a00 = a2[0];
      a01 = a2[1];
      a02 = a2[2];
      a03 = a2[3];
      a10 = a2[4];
      a11 = a2[5];
      a12 = a2[6];
      a13 = a2[7];
      a20 = a2[8];
      a21 = a2[9];
      a22 = a2[10];
      a23 = a2[11];
      out[0] = a00;
      out[1] = a01;
      out[2] = a02;
      out[3] = a03;
      out[4] = a10;
      out[5] = a11;
      out[6] = a12;
      out[7] = a13;
      out[8] = a20;
      out[9] = a21;
      out[10] = a22;
      out[11] = a23;
      out[12] = a00 * x2 + a10 * y2 + a20 * z + a2[12];
      out[13] = a01 * x2 + a11 * y2 + a21 * z + a2[13];
      out[14] = a02 * x2 + a12 * y2 + a22 * z + a2[14];
      out[15] = a03 * x2 + a13 * y2 + a23 * z + a2[15];
    }
    return out;
  }
  function scale(out, a2, v2) {
    var x2 = v2[0], y2 = v2[1], z = v2[2];
    out[0] = a2[0] * x2;
    out[1] = a2[1] * x2;
    out[2] = a2[2] * x2;
    out[3] = a2[3] * x2;
    out[4] = a2[4] * y2;
    out[5] = a2[5] * y2;
    out[6] = a2[6] * y2;
    out[7] = a2[7] * y2;
    out[8] = a2[8] * z;
    out[9] = a2[9] * z;
    out[10] = a2[10] * z;
    out[11] = a2[11] * z;
    out[12] = a2[12];
    out[13] = a2[13];
    out[14] = a2[14];
    out[15] = a2[15];
    return out;
  }
  function rotate(out, a2, rad, axis) {
    var x2 = axis[0], y2 = axis[1], z = axis[2];
    var len5 = Math.sqrt(x2 * x2 + y2 * y2 + z * z);
    var s, c2, t2;
    var a00, a01, a02, a03;
    var a10, a11, a12, a13;
    var a20, a21, a22, a23;
    var b00, b01, b02;
    var b10, b11, b12;
    var b20, b21, b22;
    if (len5 < EPSILON) {
      return null;
    }
    len5 = 1 / len5;
    x2 *= len5;
    y2 *= len5;
    z *= len5;
    s = Math.sin(rad);
    c2 = Math.cos(rad);
    t2 = 1 - c2;
    a00 = a2[0];
    a01 = a2[1];
    a02 = a2[2];
    a03 = a2[3];
    a10 = a2[4];
    a11 = a2[5];
    a12 = a2[6];
    a13 = a2[7];
    a20 = a2[8];
    a21 = a2[9];
    a22 = a2[10];
    a23 = a2[11];
    b00 = x2 * x2 * t2 + c2;
    b01 = y2 * x2 * t2 + z * s;
    b02 = z * x2 * t2 - y2 * s;
    b10 = x2 * y2 * t2 - z * s;
    b11 = y2 * y2 * t2 + c2;
    b12 = z * y2 * t2 + x2 * s;
    b20 = x2 * z * t2 + y2 * s;
    b21 = y2 * z * t2 - x2 * s;
    b22 = z * z * t2 + c2;
    out[0] = a00 * b00 + a10 * b01 + a20 * b02;
    out[1] = a01 * b00 + a11 * b01 + a21 * b02;
    out[2] = a02 * b00 + a12 * b01 + a22 * b02;
    out[3] = a03 * b00 + a13 * b01 + a23 * b02;
    out[4] = a00 * b10 + a10 * b11 + a20 * b12;
    out[5] = a01 * b10 + a11 * b11 + a21 * b12;
    out[6] = a02 * b10 + a12 * b11 + a22 * b12;
    out[7] = a03 * b10 + a13 * b11 + a23 * b12;
    out[8] = a00 * b20 + a10 * b21 + a20 * b22;
    out[9] = a01 * b20 + a11 * b21 + a21 * b22;
    out[10] = a02 * b20 + a12 * b21 + a22 * b22;
    out[11] = a03 * b20 + a13 * b21 + a23 * b22;
    if (a2 !== out) {
      out[12] = a2[12];
      out[13] = a2[13];
      out[14] = a2[14];
      out[15] = a2[15];
    }
    return out;
  }
  function rotateX(out, a2, rad) {
    var s = Math.sin(rad);
    var c2 = Math.cos(rad);
    var a10 = a2[4];
    var a11 = a2[5];
    var a12 = a2[6];
    var a13 = a2[7];
    var a20 = a2[8];
    var a21 = a2[9];
    var a22 = a2[10];
    var a23 = a2[11];
    if (a2 !== out) {
      out[0] = a2[0];
      out[1] = a2[1];
      out[2] = a2[2];
      out[3] = a2[3];
      out[12] = a2[12];
      out[13] = a2[13];
      out[14] = a2[14];
      out[15] = a2[15];
    }
    out[4] = a10 * c2 + a20 * s;
    out[5] = a11 * c2 + a21 * s;
    out[6] = a12 * c2 + a22 * s;
    out[7] = a13 * c2 + a23 * s;
    out[8] = a20 * c2 - a10 * s;
    out[9] = a21 * c2 - a11 * s;
    out[10] = a22 * c2 - a12 * s;
    out[11] = a23 * c2 - a13 * s;
    return out;
  }
  function rotateY(out, a2, rad) {
    var s = Math.sin(rad);
    var c2 = Math.cos(rad);
    var a00 = a2[0];
    var a01 = a2[1];
    var a02 = a2[2];
    var a03 = a2[3];
    var a20 = a2[8];
    var a21 = a2[9];
    var a22 = a2[10];
    var a23 = a2[11];
    if (a2 !== out) {
      out[4] = a2[4];
      out[5] = a2[5];
      out[6] = a2[6];
      out[7] = a2[7];
      out[12] = a2[12];
      out[13] = a2[13];
      out[14] = a2[14];
      out[15] = a2[15];
    }
    out[0] = a00 * c2 - a20 * s;
    out[1] = a01 * c2 - a21 * s;
    out[2] = a02 * c2 - a22 * s;
    out[3] = a03 * c2 - a23 * s;
    out[8] = a00 * s + a20 * c2;
    out[9] = a01 * s + a21 * c2;
    out[10] = a02 * s + a22 * c2;
    out[11] = a03 * s + a23 * c2;
    return out;
  }
  function rotateZ(out, a2, rad) {
    var s = Math.sin(rad);
    var c2 = Math.cos(rad);
    var a00 = a2[0];
    var a01 = a2[1];
    var a02 = a2[2];
    var a03 = a2[3];
    var a10 = a2[4];
    var a11 = a2[5];
    var a12 = a2[6];
    var a13 = a2[7];
    if (a2 !== out) {
      out[8] = a2[8];
      out[9] = a2[9];
      out[10] = a2[10];
      out[11] = a2[11];
      out[12] = a2[12];
      out[13] = a2[13];
      out[14] = a2[14];
      out[15] = a2[15];
    }
    out[0] = a00 * c2 + a10 * s;
    out[1] = a01 * c2 + a11 * s;
    out[2] = a02 * c2 + a12 * s;
    out[3] = a03 * c2 + a13 * s;
    out[4] = a10 * c2 - a00 * s;
    out[5] = a11 * c2 - a01 * s;
    out[6] = a12 * c2 - a02 * s;
    out[7] = a13 * c2 - a03 * s;
    return out;
  }
  function fromTranslation(out, v2) {
    out[0] = 1;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = 1;
    out[6] = 0;
    out[7] = 0;
    out[8] = 0;
    out[9] = 0;
    out[10] = 1;
    out[11] = 0;
    out[12] = v2[0];
    out[13] = v2[1];
    out[14] = v2[2];
    out[15] = 1;
    return out;
  }
  function fromScaling(out, v2) {
    out[0] = v2[0];
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = v2[1];
    out[6] = 0;
    out[7] = 0;
    out[8] = 0;
    out[9] = 0;
    out[10] = v2[2];
    out[11] = 0;
    out[12] = 0;
    out[13] = 0;
    out[14] = 0;
    out[15] = 1;
    return out;
  }
  function fromRotation(out, rad, axis) {
    var x2 = axis[0], y2 = axis[1], z = axis[2];
    var len5 = Math.sqrt(x2 * x2 + y2 * y2 + z * z);
    var s, c2, t2;
    if (len5 < EPSILON) {
      return null;
    }
    len5 = 1 / len5;
    x2 *= len5;
    y2 *= len5;
    z *= len5;
    s = Math.sin(rad);
    c2 = Math.cos(rad);
    t2 = 1 - c2;
    out[0] = x2 * x2 * t2 + c2;
    out[1] = y2 * x2 * t2 + z * s;
    out[2] = z * x2 * t2 - y2 * s;
    out[3] = 0;
    out[4] = x2 * y2 * t2 - z * s;
    out[5] = y2 * y2 * t2 + c2;
    out[6] = z * y2 * t2 + x2 * s;
    out[7] = 0;
    out[8] = x2 * z * t2 + y2 * s;
    out[9] = y2 * z * t2 - x2 * s;
    out[10] = z * z * t2 + c2;
    out[11] = 0;
    out[12] = 0;
    out[13] = 0;
    out[14] = 0;
    out[15] = 1;
    return out;
  }
  function fromXRotation(out, rad) {
    var s = Math.sin(rad);
    var c2 = Math.cos(rad);
    out[0] = 1;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = c2;
    out[6] = s;
    out[7] = 0;
    out[8] = 0;
    out[9] = -s;
    out[10] = c2;
    out[11] = 0;
    out[12] = 0;
    out[13] = 0;
    out[14] = 0;
    out[15] = 1;
    return out;
  }
  function fromYRotation(out, rad) {
    var s = Math.sin(rad);
    var c2 = Math.cos(rad);
    out[0] = c2;
    out[1] = 0;
    out[2] = -s;
    out[3] = 0;
    out[4] = 0;
    out[5] = 1;
    out[6] = 0;
    out[7] = 0;
    out[8] = s;
    out[9] = 0;
    out[10] = c2;
    out[11] = 0;
    out[12] = 0;
    out[13] = 0;
    out[14] = 0;
    out[15] = 1;
    return out;
  }
  function fromZRotation(out, rad) {
    var s = Math.sin(rad);
    var c2 = Math.cos(rad);
    out[0] = c2;
    out[1] = s;
    out[2] = 0;
    out[3] = 0;
    out[4] = -s;
    out[5] = c2;
    out[6] = 0;
    out[7] = 0;
    out[8] = 0;
    out[9] = 0;
    out[10] = 1;
    out[11] = 0;
    out[12] = 0;
    out[13] = 0;
    out[14] = 0;
    out[15] = 1;
    return out;
  }
  function fromRotationTranslation(out, q, v2) {
    var x2 = q[0], y2 = q[1], z = q[2], w2 = q[3];
    var x22 = x2 + x2;
    var y22 = y2 + y2;
    var z2 = z + z;
    var xx = x2 * x22;
    var xy = x2 * y22;
    var xz = x2 * z2;
    var yy = y2 * y22;
    var yz = y2 * z2;
    var zz = z * z2;
    var wx = w2 * x22;
    var wy = w2 * y22;
    var wz = w2 * z2;
    out[0] = 1 - (yy + zz);
    out[1] = xy + wz;
    out[2] = xz - wy;
    out[3] = 0;
    out[4] = xy - wz;
    out[5] = 1 - (xx + zz);
    out[6] = yz + wx;
    out[7] = 0;
    out[8] = xz + wy;
    out[9] = yz - wx;
    out[10] = 1 - (xx + yy);
    out[11] = 0;
    out[12] = v2[0];
    out[13] = v2[1];
    out[14] = v2[2];
    out[15] = 1;
    return out;
  }
  function fromQuat2(out, a2) {
    var translation = new ARRAY_TYPE(3);
    var bx = -a2[0], by = -a2[1], bz = -a2[2], bw = a2[3], ax = a2[4], ay = a2[5], az = a2[6], aw = a2[7];
    var magnitude = bx * bx + by * by + bz * bz + bw * bw;
    if (magnitude > 0) {
      translation[0] = (ax * bw + aw * bx + ay * bz - az * by) * 2 / magnitude;
      translation[1] = (ay * bw + aw * by + az * bx - ax * bz) * 2 / magnitude;
      translation[2] = (az * bw + aw * bz + ax * by - ay * bx) * 2 / magnitude;
    } else {
      translation[0] = (ax * bw + aw * bx + ay * bz - az * by) * 2;
      translation[1] = (ay * bw + aw * by + az * bx - ax * bz) * 2;
      translation[2] = (az * bw + aw * bz + ax * by - ay * bx) * 2;
    }
    fromRotationTranslation(out, a2, translation);
    return out;
  }
  function getTranslation(out, mat) {
    out[0] = mat[12];
    out[1] = mat[13];
    out[2] = mat[14];
    return out;
  }
  function getScaling(out, mat) {
    var m11 = mat[0];
    var m12 = mat[1];
    var m13 = mat[2];
    var m21 = mat[4];
    var m22 = mat[5];
    var m23 = mat[6];
    var m31 = mat[8];
    var m32 = mat[9];
    var m33 = mat[10];
    out[0] = Math.sqrt(m11 * m11 + m12 * m12 + m13 * m13);
    out[1] = Math.sqrt(m21 * m21 + m22 * m22 + m23 * m23);
    out[2] = Math.sqrt(m31 * m31 + m32 * m32 + m33 * m33);
    return out;
  }
  function getRotation(out, mat) {
    var scaling = new ARRAY_TYPE(3);
    getScaling(scaling, mat);
    var is1 = 1 / scaling[0];
    var is2 = 1 / scaling[1];
    var is3 = 1 / scaling[2];
    var sm11 = mat[0] * is1;
    var sm12 = mat[1] * is2;
    var sm13 = mat[2] * is3;
    var sm21 = mat[4] * is1;
    var sm22 = mat[5] * is2;
    var sm23 = mat[6] * is3;
    var sm31 = mat[8] * is1;
    var sm32 = mat[9] * is2;
    var sm33 = mat[10] * is3;
    var trace = sm11 + sm22 + sm33;
    var S2 = 0;
    if (trace > 0) {
      S2 = Math.sqrt(trace + 1) * 2;
      out[3] = 0.25 * S2;
      out[0] = (sm23 - sm32) / S2;
      out[1] = (sm31 - sm13) / S2;
      out[2] = (sm12 - sm21) / S2;
    } else if (sm11 > sm22 && sm11 > sm33) {
      S2 = Math.sqrt(1 + sm11 - sm22 - sm33) * 2;
      out[3] = (sm23 - sm32) / S2;
      out[0] = 0.25 * S2;
      out[1] = (sm12 + sm21) / S2;
      out[2] = (sm31 + sm13) / S2;
    } else if (sm22 > sm33) {
      S2 = Math.sqrt(1 + sm22 - sm11 - sm33) * 2;
      out[3] = (sm31 - sm13) / S2;
      out[0] = (sm12 + sm21) / S2;
      out[1] = 0.25 * S2;
      out[2] = (sm23 + sm32) / S2;
    } else {
      S2 = Math.sqrt(1 + sm33 - sm11 - sm22) * 2;
      out[3] = (sm12 - sm21) / S2;
      out[0] = (sm31 + sm13) / S2;
      out[1] = (sm23 + sm32) / S2;
      out[2] = 0.25 * S2;
    }
    return out;
  }
  function decompose(out_r, out_t, out_s, mat) {
    out_t[0] = mat[12];
    out_t[1] = mat[13];
    out_t[2] = mat[14];
    var m11 = mat[0];
    var m12 = mat[1];
    var m13 = mat[2];
    var m21 = mat[4];
    var m22 = mat[5];
    var m23 = mat[6];
    var m31 = mat[8];
    var m32 = mat[9];
    var m33 = mat[10];
    out_s[0] = Math.sqrt(m11 * m11 + m12 * m12 + m13 * m13);
    out_s[1] = Math.sqrt(m21 * m21 + m22 * m22 + m23 * m23);
    out_s[2] = Math.sqrt(m31 * m31 + m32 * m32 + m33 * m33);
    var is1 = 1 / out_s[0];
    var is2 = 1 / out_s[1];
    var is3 = 1 / out_s[2];
    var sm11 = m11 * is1;
    var sm12 = m12 * is2;
    var sm13 = m13 * is3;
    var sm21 = m21 * is1;
    var sm22 = m22 * is2;
    var sm23 = m23 * is3;
    var sm31 = m31 * is1;
    var sm32 = m32 * is2;
    var sm33 = m33 * is3;
    var trace = sm11 + sm22 + sm33;
    var S2 = 0;
    if (trace > 0) {
      S2 = Math.sqrt(trace + 1) * 2;
      out_r[3] = 0.25 * S2;
      out_r[0] = (sm23 - sm32) / S2;
      out_r[1] = (sm31 - sm13) / S2;
      out_r[2] = (sm12 - sm21) / S2;
    } else if (sm11 > sm22 && sm11 > sm33) {
      S2 = Math.sqrt(1 + sm11 - sm22 - sm33) * 2;
      out_r[3] = (sm23 - sm32) / S2;
      out_r[0] = 0.25 * S2;
      out_r[1] = (sm12 + sm21) / S2;
      out_r[2] = (sm31 + sm13) / S2;
    } else if (sm22 > sm33) {
      S2 = Math.sqrt(1 + sm22 - sm11 - sm33) * 2;
      out_r[3] = (sm31 - sm13) / S2;
      out_r[0] = (sm12 + sm21) / S2;
      out_r[1] = 0.25 * S2;
      out_r[2] = (sm23 + sm32) / S2;
    } else {
      S2 = Math.sqrt(1 + sm33 - sm11 - sm22) * 2;
      out_r[3] = (sm12 - sm21) / S2;
      out_r[0] = (sm31 + sm13) / S2;
      out_r[1] = (sm23 + sm32) / S2;
      out_r[2] = 0.25 * S2;
    }
    return out_r;
  }
  function fromRotationTranslationScale(out, q, v2, s) {
    var x2 = q[0], y2 = q[1], z = q[2], w2 = q[3];
    var x22 = x2 + x2;
    var y22 = y2 + y2;
    var z2 = z + z;
    var xx = x2 * x22;
    var xy = x2 * y22;
    var xz = x2 * z2;
    var yy = y2 * y22;
    var yz = y2 * z2;
    var zz = z * z2;
    var wx = w2 * x22;
    var wy = w2 * y22;
    var wz = w2 * z2;
    var sx = s[0];
    var sy = s[1];
    var sz = s[2];
    out[0] = (1 - (yy + zz)) * sx;
    out[1] = (xy + wz) * sx;
    out[2] = (xz - wy) * sx;
    out[3] = 0;
    out[4] = (xy - wz) * sy;
    out[5] = (1 - (xx + zz)) * sy;
    out[6] = (yz + wx) * sy;
    out[7] = 0;
    out[8] = (xz + wy) * sz;
    out[9] = (yz - wx) * sz;
    out[10] = (1 - (xx + yy)) * sz;
    out[11] = 0;
    out[12] = v2[0];
    out[13] = v2[1];
    out[14] = v2[2];
    out[15] = 1;
    return out;
  }
  function fromRotationTranslationScaleOrigin(out, q, v2, s, o2) {
    var x2 = q[0], y2 = q[1], z = q[2], w2 = q[3];
    var x22 = x2 + x2;
    var y22 = y2 + y2;
    var z2 = z + z;
    var xx = x2 * x22;
    var xy = x2 * y22;
    var xz = x2 * z2;
    var yy = y2 * y22;
    var yz = y2 * z2;
    var zz = z * z2;
    var wx = w2 * x22;
    var wy = w2 * y22;
    var wz = w2 * z2;
    var sx = s[0];
    var sy = s[1];
    var sz = s[2];
    var ox = o2[0];
    var oy = o2[1];
    var oz = o2[2];
    var out0 = (1 - (yy + zz)) * sx;
    var out1 = (xy + wz) * sx;
    var out2 = (xz - wy) * sx;
    var out4 = (xy - wz) * sy;
    var out5 = (1 - (xx + zz)) * sy;
    var out6 = (yz + wx) * sy;
    var out8 = (xz + wy) * sz;
    var out9 = (yz - wx) * sz;
    var out10 = (1 - (xx + yy)) * sz;
    out[0] = out0;
    out[1] = out1;
    out[2] = out2;
    out[3] = 0;
    out[4] = out4;
    out[5] = out5;
    out[6] = out6;
    out[7] = 0;
    out[8] = out8;
    out[9] = out9;
    out[10] = out10;
    out[11] = 0;
    out[12] = v2[0] + ox - (out0 * ox + out4 * oy + out8 * oz);
    out[13] = v2[1] + oy - (out1 * ox + out5 * oy + out9 * oz);
    out[14] = v2[2] + oz - (out2 * ox + out6 * oy + out10 * oz);
    out[15] = 1;
    return out;
  }
  function fromQuat(out, q) {
    var x2 = q[0], y2 = q[1], z = q[2], w2 = q[3];
    var x22 = x2 + x2;
    var y22 = y2 + y2;
    var z2 = z + z;
    var xx = x2 * x22;
    var yx = y2 * x22;
    var yy = y2 * y22;
    var zx = z * x22;
    var zy = z * y22;
    var zz = z * z2;
    var wx = w2 * x22;
    var wy = w2 * y22;
    var wz = w2 * z2;
    out[0] = 1 - yy - zz;
    out[1] = yx + wz;
    out[2] = zx - wy;
    out[3] = 0;
    out[4] = yx - wz;
    out[5] = 1 - xx - zz;
    out[6] = zy + wx;
    out[7] = 0;
    out[8] = zx + wy;
    out[9] = zy - wx;
    out[10] = 1 - xx - yy;
    out[11] = 0;
    out[12] = 0;
    out[13] = 0;
    out[14] = 0;
    out[15] = 1;
    return out;
  }
  function frustum(out, left, right, bottom, top, near, far) {
    var rl = 1 / (right - left);
    var tb = 1 / (top - bottom);
    var nf = 1 / (near - far);
    out[0] = near * 2 * rl;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = near * 2 * tb;
    out[6] = 0;
    out[7] = 0;
    out[8] = (right + left) * rl;
    out[9] = (top + bottom) * tb;
    out[10] = (far + near) * nf;
    out[11] = -1;
    out[12] = 0;
    out[13] = 0;
    out[14] = far * near * 2 * nf;
    out[15] = 0;
    return out;
  }
  function perspectiveNO(out, fovy, aspect, near, far) {
    var f2 = 1 / Math.tan(fovy / 2);
    out[0] = f2 / aspect;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = f2;
    out[6] = 0;
    out[7] = 0;
    out[8] = 0;
    out[9] = 0;
    out[11] = -1;
    out[12] = 0;
    out[13] = 0;
    out[15] = 0;
    if (far != null && far !== Infinity) {
      var nf = 1 / (near - far);
      out[10] = (far + near) * nf;
      out[14] = 2 * far * near * nf;
    } else {
      out[10] = -1;
      out[14] = -2 * near;
    }
    return out;
  }
  var perspective = perspectiveNO;
  function perspectiveZO(out, fovy, aspect, near, far) {
    var f2 = 1 / Math.tan(fovy / 2);
    out[0] = f2 / aspect;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = f2;
    out[6] = 0;
    out[7] = 0;
    out[8] = 0;
    out[9] = 0;
    out[11] = -1;
    out[12] = 0;
    out[13] = 0;
    out[15] = 0;
    if (far != null && far !== Infinity) {
      var nf = 1 / (near - far);
      out[10] = far * nf;
      out[14] = far * near * nf;
    } else {
      out[10] = -1;
      out[14] = -near;
    }
    return out;
  }
  function perspectiveFromFieldOfView(out, fov, near, far) {
    var upTan = Math.tan(fov.upDegrees * Math.PI / 180);
    var downTan = Math.tan(fov.downDegrees * Math.PI / 180);
    var leftTan = Math.tan(fov.leftDegrees * Math.PI / 180);
    var rightTan = Math.tan(fov.rightDegrees * Math.PI / 180);
    var xScale = 2 / (leftTan + rightTan);
    var yScale = 2 / (upTan + downTan);
    out[0] = xScale;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = yScale;
    out[6] = 0;
    out[7] = 0;
    out[8] = -((leftTan - rightTan) * xScale * 0.5);
    out[9] = (upTan - downTan) * yScale * 0.5;
    out[10] = far / (near - far);
    out[11] = -1;
    out[12] = 0;
    out[13] = 0;
    out[14] = far * near / (near - far);
    out[15] = 0;
    return out;
  }
  function orthoNO(out, left, right, bottom, top, near, far) {
    var lr = 1 / (left - right);
    var bt = 1 / (bottom - top);
    var nf = 1 / (near - far);
    out[0] = -2 * lr;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = -2 * bt;
    out[6] = 0;
    out[7] = 0;
    out[8] = 0;
    out[9] = 0;
    out[10] = 2 * nf;
    out[11] = 0;
    out[12] = (left + right) * lr;
    out[13] = (top + bottom) * bt;
    out[14] = (far + near) * nf;
    out[15] = 1;
    return out;
  }
  var ortho = orthoNO;
  function orthoZO(out, left, right, bottom, top, near, far) {
    var lr = 1 / (left - right);
    var bt = 1 / (bottom - top);
    var nf = 1 / (near - far);
    out[0] = -2 * lr;
    out[1] = 0;
    out[2] = 0;
    out[3] = 0;
    out[4] = 0;
    out[5] = -2 * bt;
    out[6] = 0;
    out[7] = 0;
    out[8] = 0;
    out[9] = 0;
    out[10] = nf;
    out[11] = 0;
    out[12] = (left + right) * lr;
    out[13] = (top + bottom) * bt;
    out[14] = near * nf;
    out[15] = 1;
    return out;
  }
  function lookAt(out, eye, center, up) {
    var x0, x1, x2, y0, y1, y2, z0, z1, z2, len5;
    var eyex = eye[0];
    var eyey = eye[1];
    var eyez = eye[2];
    var upx = up[0];
    var upy = up[1];
    var upz = up[2];
    var centerx = center[0];
    var centery = center[1];
    var centerz = center[2];
    if (Math.abs(eyex - centerx) < EPSILON && Math.abs(eyey - centery) < EPSILON && Math.abs(eyez - centerz) < EPSILON) {
      return identity(out);
    }
    z0 = eyex - centerx;
    z1 = eyey - centery;
    z2 = eyez - centerz;
    len5 = 1 / Math.sqrt(z0 * z0 + z1 * z1 + z2 * z2);
    z0 *= len5;
    z1 *= len5;
    z2 *= len5;
    x0 = upy * z2 - upz * z1;
    x1 = upz * z0 - upx * z2;
    x2 = upx * z1 - upy * z0;
    len5 = Math.sqrt(x0 * x0 + x1 * x1 + x2 * x2);
    if (!len5) {
      x0 = 0;
      x1 = 0;
      x2 = 0;
    } else {
      len5 = 1 / len5;
      x0 *= len5;
      x1 *= len5;
      x2 *= len5;
    }
    y0 = z1 * x2 - z2 * x1;
    y1 = z2 * x0 - z0 * x2;
    y2 = z0 * x1 - z1 * x0;
    len5 = Math.sqrt(y0 * y0 + y1 * y1 + y2 * y2);
    if (!len5) {
      y0 = 0;
      y1 = 0;
      y2 = 0;
    } else {
      len5 = 1 / len5;
      y0 *= len5;
      y1 *= len5;
      y2 *= len5;
    }
    out[0] = x0;
    out[1] = y0;
    out[2] = z0;
    out[3] = 0;
    out[4] = x1;
    out[5] = y1;
    out[6] = z1;
    out[7] = 0;
    out[8] = x2;
    out[9] = y2;
    out[10] = z2;
    out[11] = 0;
    out[12] = -(x0 * eyex + x1 * eyey + x2 * eyez);
    out[13] = -(y0 * eyex + y1 * eyey + y2 * eyez);
    out[14] = -(z0 * eyex + z1 * eyey + z2 * eyez);
    out[15] = 1;
    return out;
  }
  function targetTo(out, eye, target, up) {
    var eyex = eye[0], eyey = eye[1], eyez = eye[2], upx = up[0], upy = up[1], upz = up[2];
    var z0 = eyex - target[0], z1 = eyey - target[1], z2 = eyez - target[2];
    var len5 = z0 * z0 + z1 * z1 + z2 * z2;
    if (len5 > 0) {
      len5 = 1 / Math.sqrt(len5);
      z0 *= len5;
      z1 *= len5;
      z2 *= len5;
    }
    var x0 = upy * z2 - upz * z1, x1 = upz * z0 - upx * z2, x2 = upx * z1 - upy * z0;
    len5 = x0 * x0 + x1 * x1 + x2 * x2;
    if (len5 > 0) {
      len5 = 1 / Math.sqrt(len5);
      x0 *= len5;
      x1 *= len5;
      x2 *= len5;
    }
    out[0] = x0;
    out[1] = x1;
    out[2] = x2;
    out[3] = 0;
    out[4] = z1 * x2 - z2 * x1;
    out[5] = z2 * x0 - z0 * x2;
    out[6] = z0 * x1 - z1 * x0;
    out[7] = 0;
    out[8] = z0;
    out[9] = z1;
    out[10] = z2;
    out[11] = 0;
    out[12] = eyex;
    out[13] = eyey;
    out[14] = eyez;
    out[15] = 1;
    return out;
  }
  function str(a2) {
    return "mat4(" + a2[0] + ", " + a2[1] + ", " + a2[2] + ", " + a2[3] + ", " + a2[4] + ", " + a2[5] + ", " + a2[6] + ", " + a2[7] + ", " + a2[8] + ", " + a2[9] + ", " + a2[10] + ", " + a2[11] + ", " + a2[12] + ", " + a2[13] + ", " + a2[14] + ", " + a2[15] + ")";
  }
  function frob(a2) {
    return Math.sqrt(a2[0] * a2[0] + a2[1] * a2[1] + a2[2] * a2[2] + a2[3] * a2[3] + a2[4] * a2[4] + a2[5] * a2[5] + a2[6] * a2[6] + a2[7] * a2[7] + a2[8] * a2[8] + a2[9] * a2[9] + a2[10] * a2[10] + a2[11] * a2[11] + a2[12] * a2[12] + a2[13] * a2[13] + a2[14] * a2[14] + a2[15] * a2[15]);
  }
  function add(out, a2, b2) {
    out[0] = a2[0] + b2[0];
    out[1] = a2[1] + b2[1];
    out[2] = a2[2] + b2[2];
    out[3] = a2[3] + b2[3];
    out[4] = a2[4] + b2[4];
    out[5] = a2[5] + b2[5];
    out[6] = a2[6] + b2[6];
    out[7] = a2[7] + b2[7];
    out[8] = a2[8] + b2[8];
    out[9] = a2[9] + b2[9];
    out[10] = a2[10] + b2[10];
    out[11] = a2[11] + b2[11];
    out[12] = a2[12] + b2[12];
    out[13] = a2[13] + b2[13];
    out[14] = a2[14] + b2[14];
    out[15] = a2[15] + b2[15];
    return out;
  }
  function subtract(out, a2, b2) {
    out[0] = a2[0] - b2[0];
    out[1] = a2[1] - b2[1];
    out[2] = a2[2] - b2[2];
    out[3] = a2[3] - b2[3];
    out[4] = a2[4] - b2[4];
    out[5] = a2[5] - b2[5];
    out[6] = a2[6] - b2[6];
    out[7] = a2[7] - b2[7];
    out[8] = a2[8] - b2[8];
    out[9] = a2[9] - b2[9];
    out[10] = a2[10] - b2[10];
    out[11] = a2[11] - b2[11];
    out[12] = a2[12] - b2[12];
    out[13] = a2[13] - b2[13];
    out[14] = a2[14] - b2[14];
    out[15] = a2[15] - b2[15];
    return out;
  }
  function multiplyScalar(out, a2, b2) {
    out[0] = a2[0] * b2;
    out[1] = a2[1] * b2;
    out[2] = a2[2] * b2;
    out[3] = a2[3] * b2;
    out[4] = a2[4] * b2;
    out[5] = a2[5] * b2;
    out[6] = a2[6] * b2;
    out[7] = a2[7] * b2;
    out[8] = a2[8] * b2;
    out[9] = a2[9] * b2;
    out[10] = a2[10] * b2;
    out[11] = a2[11] * b2;
    out[12] = a2[12] * b2;
    out[13] = a2[13] * b2;
    out[14] = a2[14] * b2;
    out[15] = a2[15] * b2;
    return out;
  }
  function multiplyScalarAndAdd(out, a2, b2, scale7) {
    out[0] = a2[0] + b2[0] * scale7;
    out[1] = a2[1] + b2[1] * scale7;
    out[2] = a2[2] + b2[2] * scale7;
    out[3] = a2[3] + b2[3] * scale7;
    out[4] = a2[4] + b2[4] * scale7;
    out[5] = a2[5] + b2[5] * scale7;
    out[6] = a2[6] + b2[6] * scale7;
    out[7] = a2[7] + b2[7] * scale7;
    out[8] = a2[8] + b2[8] * scale7;
    out[9] = a2[9] + b2[9] * scale7;
    out[10] = a2[10] + b2[10] * scale7;
    out[11] = a2[11] + b2[11] * scale7;
    out[12] = a2[12] + b2[12] * scale7;
    out[13] = a2[13] + b2[13] * scale7;
    out[14] = a2[14] + b2[14] * scale7;
    out[15] = a2[15] + b2[15] * scale7;
    return out;
  }
  function exactEquals(a2, b2) {
    return a2[0] === b2[0] && a2[1] === b2[1] && a2[2] === b2[2] && a2[3] === b2[3] && a2[4] === b2[4] && a2[5] === b2[5] && a2[6] === b2[6] && a2[7] === b2[7] && a2[8] === b2[8] && a2[9] === b2[9] && a2[10] === b2[10] && a2[11] === b2[11] && a2[12] === b2[12] && a2[13] === b2[13] && a2[14] === b2[14] && a2[15] === b2[15];
  }
  function equals(a2, b2) {
    var a0 = a2[0], a1 = a2[1], a22 = a2[2], a3 = a2[3];
    var a4 = a2[4], a5 = a2[5], a6 = a2[6], a7 = a2[7];
    var a8 = a2[8], a9 = a2[9], a10 = a2[10], a11 = a2[11];
    var a12 = a2[12], a13 = a2[13], a14 = a2[14], a15 = a2[15];
    var b0 = b2[0], b1 = b2[1], b22 = b2[2], b3 = b2[3];
    var b4 = b2[4], b5 = b2[5], b6 = b2[6], b7 = b2[7];
    var b8 = b2[8], b9 = b2[9], b10 = b2[10], b11 = b2[11];
    var b12 = b2[12], b13 = b2[13], b14 = b2[14], b15 = b2[15];
    return Math.abs(a0 - b0) <= EPSILON * Math.max(1, Math.abs(a0), Math.abs(b0)) && Math.abs(a1 - b1) <= EPSILON * Math.max(1, Math.abs(a1), Math.abs(b1)) && Math.abs(a22 - b22) <= EPSILON * Math.max(1, Math.abs(a22), Math.abs(b22)) && Math.abs(a3 - b3) <= EPSILON * Math.max(1, Math.abs(a3), Math.abs(b3)) && Math.abs(a4 - b4) <= EPSILON * Math.max(1, Math.abs(a4), Math.abs(b4)) && Math.abs(a5 - b5) <= EPSILON * Math.max(1, Math.abs(a5), Math.abs(b5)) && Math.abs(a6 - b6) <= EPSILON * Math.max(1, Math.abs(a6), Math.abs(b6)) && Math.abs(a7 - b7) <= EPSILON * Math.max(1, Math.abs(a7), Math.abs(b7)) && Math.abs(a8 - b8) <= EPSILON * Math.max(1, Math.abs(a8), Math.abs(b8)) && Math.abs(a9 - b9) <= EPSILON * Math.max(1, Math.abs(a9), Math.abs(b9)) && Math.abs(a10 - b10) <= EPSILON * Math.max(1, Math.abs(a10), Math.abs(b10)) && Math.abs(a11 - b11) <= EPSILON * Math.max(1, Math.abs(a11), Math.abs(b11)) && Math.abs(a12 - b12) <= EPSILON * Math.max(1, Math.abs(a12), Math.abs(b12)) && Math.abs(a13 - b13) <= EPSILON * Math.max(1, Math.abs(a13), Math.abs(b13)) && Math.abs(a14 - b14) <= EPSILON * Math.max(1, Math.abs(a14), Math.abs(b14)) && Math.abs(a15 - b15) <= EPSILON * Math.max(1, Math.abs(a15), Math.abs(b15));
  }
  var mul = multiply;
  var sub = subtract;

  // node_modules/gl-matrix/esm/quat.js
  var quat_exports = {};
  __export(quat_exports, {
    add: () => add4,
    calculateW: () => calculateW,
    clone: () => clone4,
    conjugate: () => conjugate,
    copy: () => copy4,
    create: () => create5,
    dot: () => dot3,
    equals: () => equals3,
    exactEquals: () => exactEquals4,
    exp: () => exp,
    fromEuler: () => fromEuler,
    fromMat3: () => fromMat3,
    fromValues: () => fromValues4,
    getAngle: () => getAngle,
    getAxisAngle: () => getAxisAngle,
    identity: () => identity2,
    invert: () => invert2,
    len: () => len2,
    length: () => length3,
    lerp: () => lerp3,
    ln: () => ln,
    mul: () => mul3,
    multiply: () => multiply3,
    normalize: () => normalize3,
    pow: () => pow,
    random: () => random2,
    rotateX: () => rotateX3,
    rotateY: () => rotateY3,
    rotateZ: () => rotateZ3,
    rotationTo: () => rotationTo,
    scale: () => scale4,
    set: () => set4,
    setAxes: () => setAxes,
    setAxisAngle: () => setAxisAngle,
    slerp: () => slerp2,
    sqlerp: () => sqlerp,
    sqrLen: () => sqrLen2,
    squaredLength: () => squaredLength3,
    str: () => str3
  });

  // node_modules/gl-matrix/esm/vec3.js
  var vec3_exports = {};
  __export(vec3_exports, {
    add: () => add2,
    angle: () => angle,
    bezier: () => bezier,
    ceil: () => ceil,
    clone: () => clone2,
    copy: () => copy2,
    create: () => create3,
    cross: () => cross,
    dist: () => dist,
    distance: () => distance,
    div: () => div,
    divide: () => divide,
    dot: () => dot,
    equals: () => equals2,
    exactEquals: () => exactEquals2,
    floor: () => floor,
    forEach: () => forEach,
    fromValues: () => fromValues2,
    hermite: () => hermite,
    inverse: () => inverse,
    len: () => len,
    length: () => length,
    lerp: () => lerp,
    max: () => max,
    min: () => min,
    mul: () => mul2,
    multiply: () => multiply2,
    negate: () => negate,
    normalize: () => normalize,
    random: () => random,
    rotateX: () => rotateX2,
    rotateY: () => rotateY2,
    rotateZ: () => rotateZ2,
    round: () => round2,
    scale: () => scale2,
    scaleAndAdd: () => scaleAndAdd,
    set: () => set2,
    slerp: () => slerp,
    sqrDist: () => sqrDist,
    sqrLen: () => sqrLen,
    squaredDistance: () => squaredDistance,
    squaredLength: () => squaredLength,
    str: () => str2,
    sub: () => sub2,
    subtract: () => subtract2,
    transformMat3: () => transformMat3,
    transformMat4: () => transformMat4,
    transformQuat: () => transformQuat,
    zero: () => zero
  });
  function create3() {
    var out = new ARRAY_TYPE(3);
    if (ARRAY_TYPE != Float32Array) {
      out[0] = 0;
      out[1] = 0;
      out[2] = 0;
    }
    return out;
  }
  function clone2(a2) {
    var out = new ARRAY_TYPE(3);
    out[0] = a2[0];
    out[1] = a2[1];
    out[2] = a2[2];
    return out;
  }
  function length(a2) {
    var x2 = a2[0];
    var y2 = a2[1];
    var z = a2[2];
    return Math.sqrt(x2 * x2 + y2 * y2 + z * z);
  }
  function fromValues2(x2, y2, z) {
    var out = new ARRAY_TYPE(3);
    out[0] = x2;
    out[1] = y2;
    out[2] = z;
    return out;
  }
  function copy2(out, a2) {
    out[0] = a2[0];
    out[1] = a2[1];
    out[2] = a2[2];
    return out;
  }
  function set2(out, x2, y2, z) {
    out[0] = x2;
    out[1] = y2;
    out[2] = z;
    return out;
  }
  function add2(out, a2, b2) {
    out[0] = a2[0] + b2[0];
    out[1] = a2[1] + b2[1];
    out[2] = a2[2] + b2[2];
    return out;
  }
  function subtract2(out, a2, b2) {
    out[0] = a2[0] - b2[0];
    out[1] = a2[1] - b2[1];
    out[2] = a2[2] - b2[2];
    return out;
  }
  function multiply2(out, a2, b2) {
    out[0] = a2[0] * b2[0];
    out[1] = a2[1] * b2[1];
    out[2] = a2[2] * b2[2];
    return out;
  }
  function divide(out, a2, b2) {
    out[0] = a2[0] / b2[0];
    out[1] = a2[1] / b2[1];
    out[2] = a2[2] / b2[2];
    return out;
  }
  function ceil(out, a2) {
    out[0] = Math.ceil(a2[0]);
    out[1] = Math.ceil(a2[1]);
    out[2] = Math.ceil(a2[2]);
    return out;
  }
  function floor(out, a2) {
    out[0] = Math.floor(a2[0]);
    out[1] = Math.floor(a2[1]);
    out[2] = Math.floor(a2[2]);
    return out;
  }
  function min(out, a2, b2) {
    out[0] = Math.min(a2[0], b2[0]);
    out[1] = Math.min(a2[1], b2[1]);
    out[2] = Math.min(a2[2], b2[2]);
    return out;
  }
  function max(out, a2, b2) {
    out[0] = Math.max(a2[0], b2[0]);
    out[1] = Math.max(a2[1], b2[1]);
    out[2] = Math.max(a2[2], b2[2]);
    return out;
  }
  function round2(out, a2) {
    out[0] = round(a2[0]);
    out[1] = round(a2[1]);
    out[2] = round(a2[2]);
    return out;
  }
  function scale2(out, a2, b2) {
    out[0] = a2[0] * b2;
    out[1] = a2[1] * b2;
    out[2] = a2[2] * b2;
    return out;
  }
  function scaleAndAdd(out, a2, b2, scale7) {
    out[0] = a2[0] + b2[0] * scale7;
    out[1] = a2[1] + b2[1] * scale7;
    out[2] = a2[2] + b2[2] * scale7;
    return out;
  }
  function distance(a2, b2) {
    var x2 = b2[0] - a2[0];
    var y2 = b2[1] - a2[1];
    var z = b2[2] - a2[2];
    return Math.sqrt(x2 * x2 + y2 * y2 + z * z);
  }
  function squaredDistance(a2, b2) {
    var x2 = b2[0] - a2[0];
    var y2 = b2[1] - a2[1];
    var z = b2[2] - a2[2];
    return x2 * x2 + y2 * y2 + z * z;
  }
  function squaredLength(a2) {
    var x2 = a2[0];
    var y2 = a2[1];
    var z = a2[2];
    return x2 * x2 + y2 * y2 + z * z;
  }
  function negate(out, a2) {
    out[0] = -a2[0];
    out[1] = -a2[1];
    out[2] = -a2[2];
    return out;
  }
  function inverse(out, a2) {
    out[0] = 1 / a2[0];
    out[1] = 1 / a2[1];
    out[2] = 1 / a2[2];
    return out;
  }
  function normalize(out, a2) {
    var x2 = a2[0];
    var y2 = a2[1];
    var z = a2[2];
    var len5 = x2 * x2 + y2 * y2 + z * z;
    if (len5 > 0) {
      len5 = 1 / Math.sqrt(len5);
    }
    out[0] = a2[0] * len5;
    out[1] = a2[1] * len5;
    out[2] = a2[2] * len5;
    return out;
  }
  function dot(a2, b2) {
    return a2[0] * b2[0] + a2[1] * b2[1] + a2[2] * b2[2];
  }
  function cross(out, a2, b2) {
    var ax = a2[0], ay = a2[1], az = a2[2];
    var bx = b2[0], by = b2[1], bz = b2[2];
    out[0] = ay * bz - az * by;
    out[1] = az * bx - ax * bz;
    out[2] = ax * by - ay * bx;
    return out;
  }
  function lerp(out, a2, b2, t2) {
    var ax = a2[0];
    var ay = a2[1];
    var az = a2[2];
    out[0] = ax + t2 * (b2[0] - ax);
    out[1] = ay + t2 * (b2[1] - ay);
    out[2] = az + t2 * (b2[2] - az);
    return out;
  }
  function slerp(out, a2, b2, t2) {
    var angle3 = Math.acos(Math.min(Math.max(dot(a2, b2), -1), 1));
    var sinTotal = Math.sin(angle3);
    var ratioA = Math.sin((1 - t2) * angle3) / sinTotal;
    var ratioB = Math.sin(t2 * angle3) / sinTotal;
    out[0] = ratioA * a2[0] + ratioB * b2[0];
    out[1] = ratioA * a2[1] + ratioB * b2[1];
    out[2] = ratioA * a2[2] + ratioB * b2[2];
    return out;
  }
  function hermite(out, a2, b2, c2, d2, t2) {
    var factorTimes2 = t2 * t2;
    var factor1 = factorTimes2 * (2 * t2 - 3) + 1;
    var factor2 = factorTimes2 * (t2 - 2) + t2;
    var factor3 = factorTimes2 * (t2 - 1);
    var factor4 = factorTimes2 * (3 - 2 * t2);
    out[0] = a2[0] * factor1 + b2[0] * factor2 + c2[0] * factor3 + d2[0] * factor4;
    out[1] = a2[1] * factor1 + b2[1] * factor2 + c2[1] * factor3 + d2[1] * factor4;
    out[2] = a2[2] * factor1 + b2[2] * factor2 + c2[2] * factor3 + d2[2] * factor4;
    return out;
  }
  function bezier(out, a2, b2, c2, d2, t2) {
    var inverseFactor = 1 - t2;
    var inverseFactorTimesTwo = inverseFactor * inverseFactor;
    var factorTimes2 = t2 * t2;
    var factor1 = inverseFactorTimesTwo * inverseFactor;
    var factor2 = 3 * t2 * inverseFactorTimesTwo;
    var factor3 = 3 * factorTimes2 * inverseFactor;
    var factor4 = factorTimes2 * t2;
    out[0] = a2[0] * factor1 + b2[0] * factor2 + c2[0] * factor3 + d2[0] * factor4;
    out[1] = a2[1] * factor1 + b2[1] * factor2 + c2[1] * factor3 + d2[1] * factor4;
    out[2] = a2[2] * factor1 + b2[2] * factor2 + c2[2] * factor3 + d2[2] * factor4;
    return out;
  }
  function random(out, scale7) {
    scale7 = scale7 === void 0 ? 1 : scale7;
    var r2 = RANDOM() * 2 * Math.PI;
    var z = RANDOM() * 2 - 1;
    var zScale = Math.sqrt(1 - z * z) * scale7;
    out[0] = Math.cos(r2) * zScale;
    out[1] = Math.sin(r2) * zScale;
    out[2] = z * scale7;
    return out;
  }
  function transformMat4(out, a2, m2) {
    var x2 = a2[0], y2 = a2[1], z = a2[2];
    var w2 = m2[3] * x2 + m2[7] * y2 + m2[11] * z + m2[15];
    w2 = w2 || 1;
    out[0] = (m2[0] * x2 + m2[4] * y2 + m2[8] * z + m2[12]) / w2;
    out[1] = (m2[1] * x2 + m2[5] * y2 + m2[9] * z + m2[13]) / w2;
    out[2] = (m2[2] * x2 + m2[6] * y2 + m2[10] * z + m2[14]) / w2;
    return out;
  }
  function transformMat3(out, a2, m2) {
    var x2 = a2[0], y2 = a2[1], z = a2[2];
    out[0] = x2 * m2[0] + y2 * m2[3] + z * m2[6];
    out[1] = x2 * m2[1] + y2 * m2[4] + z * m2[7];
    out[2] = x2 * m2[2] + y2 * m2[5] + z * m2[8];
    return out;
  }
  function transformQuat(out, a2, q) {
    var qx = q[0], qy = q[1], qz = q[2], qw = q[3];
    var vx = a2[0], vy = a2[1], vz = a2[2];
    var tx = qy * vz - qz * vy;
    var ty = qz * vx - qx * vz;
    var tz = qx * vy - qy * vx;
    tx = tx + tx;
    ty = ty + ty;
    tz = tz + tz;
    out[0] = vx + qw * tx + qy * tz - qz * ty;
    out[1] = vy + qw * ty + qz * tx - qx * tz;
    out[2] = vz + qw * tz + qx * ty - qy * tx;
    return out;
  }
  function rotateX2(out, a2, b2, rad) {
    var p2 = [], r2 = [];
    p2[0] = a2[0] - b2[0];
    p2[1] = a2[1] - b2[1];
    p2[2] = a2[2] - b2[2];
    r2[0] = p2[0];
    r2[1] = p2[1] * Math.cos(rad) - p2[2] * Math.sin(rad);
    r2[2] = p2[1] * Math.sin(rad) + p2[2] * Math.cos(rad);
    out[0] = r2[0] + b2[0];
    out[1] = r2[1] + b2[1];
    out[2] = r2[2] + b2[2];
    return out;
  }
  function rotateY2(out, a2, b2, rad) {
    var p2 = [], r2 = [];
    p2[0] = a2[0] - b2[0];
    p2[1] = a2[1] - b2[1];
    p2[2] = a2[2] - b2[2];
    r2[0] = p2[2] * Math.sin(rad) + p2[0] * Math.cos(rad);
    r2[1] = p2[1];
    r2[2] = p2[2] * Math.cos(rad) - p2[0] * Math.sin(rad);
    out[0] = r2[0] + b2[0];
    out[1] = r2[1] + b2[1];
    out[2] = r2[2] + b2[2];
    return out;
  }
  function rotateZ2(out, a2, b2, rad) {
    var p2 = [], r2 = [];
    p2[0] = a2[0] - b2[0];
    p2[1] = a2[1] - b2[1];
    p2[2] = a2[2] - b2[2];
    r2[0] = p2[0] * Math.cos(rad) - p2[1] * Math.sin(rad);
    r2[1] = p2[0] * Math.sin(rad) + p2[1] * Math.cos(rad);
    r2[2] = p2[2];
    out[0] = r2[0] + b2[0];
    out[1] = r2[1] + b2[1];
    out[2] = r2[2] + b2[2];
    return out;
  }
  function angle(a2, b2) {
    var ax = a2[0], ay = a2[1], az = a2[2], bx = b2[0], by = b2[1], bz = b2[2], mag = Math.sqrt((ax * ax + ay * ay + az * az) * (bx * bx + by * by + bz * bz)), cosine = mag && dot(a2, b2) / mag;
    return Math.acos(Math.min(Math.max(cosine, -1), 1));
  }
  function zero(out) {
    out[0] = 0;
    out[1] = 0;
    out[2] = 0;
    return out;
  }
  function str2(a2) {
    return "vec3(" + a2[0] + ", " + a2[1] + ", " + a2[2] + ")";
  }
  function exactEquals2(a2, b2) {
    return a2[0] === b2[0] && a2[1] === b2[1] && a2[2] === b2[2];
  }
  function equals2(a2, b2) {
    var a0 = a2[0], a1 = a2[1], a22 = a2[2];
    var b0 = b2[0], b1 = b2[1], b22 = b2[2];
    return Math.abs(a0 - b0) <= EPSILON * Math.max(1, Math.abs(a0), Math.abs(b0)) && Math.abs(a1 - b1) <= EPSILON * Math.max(1, Math.abs(a1), Math.abs(b1)) && Math.abs(a22 - b22) <= EPSILON * Math.max(1, Math.abs(a22), Math.abs(b22));
  }
  var sub2 = subtract2;
  var mul2 = multiply2;
  var div = divide;
  var dist = distance;
  var sqrDist = squaredDistance;
  var len = length;
  var sqrLen = squaredLength;
  var forEach = function() {
    var vec = create3();
    return function(a2, stride, offset2, count, fn, arg) {
      var i2, l2;
      if (!stride) {
        stride = 3;
      }
      if (!offset2) {
        offset2 = 0;
      }
      if (count) {
        l2 = Math.min(count * stride + offset2, a2.length);
      } else {
        l2 = a2.length;
      }
      for (i2 = offset2; i2 < l2; i2 += stride) {
        vec[0] = a2[i2];
        vec[1] = a2[i2 + 1];
        vec[2] = a2[i2 + 2];
        fn(vec, vec, arg);
        a2[i2] = vec[0];
        a2[i2 + 1] = vec[1];
        a2[i2 + 2] = vec[2];
      }
      return a2;
    };
  }();

  // node_modules/gl-matrix/esm/vec4.js
  function create4() {
    var out = new ARRAY_TYPE(4);
    if (ARRAY_TYPE != Float32Array) {
      out[0] = 0;
      out[1] = 0;
      out[2] = 0;
      out[3] = 0;
    }
    return out;
  }
  function clone3(a2) {
    var out = new ARRAY_TYPE(4);
    out[0] = a2[0];
    out[1] = a2[1];
    out[2] = a2[2];
    out[3] = a2[3];
    return out;
  }
  function fromValues3(x2, y2, z, w2) {
    var out = new ARRAY_TYPE(4);
    out[0] = x2;
    out[1] = y2;
    out[2] = z;
    out[3] = w2;
    return out;
  }
  function copy3(out, a2) {
    out[0] = a2[0];
    out[1] = a2[1];
    out[2] = a2[2];
    out[3] = a2[3];
    return out;
  }
  function set3(out, x2, y2, z, w2) {
    out[0] = x2;
    out[1] = y2;
    out[2] = z;
    out[3] = w2;
    return out;
  }
  function add3(out, a2, b2) {
    out[0] = a2[0] + b2[0];
    out[1] = a2[1] + b2[1];
    out[2] = a2[2] + b2[2];
    out[3] = a2[3] + b2[3];
    return out;
  }
  function scale3(out, a2, b2) {
    out[0] = a2[0] * b2;
    out[1] = a2[1] * b2;
    out[2] = a2[2] * b2;
    out[3] = a2[3] * b2;
    return out;
  }
  function length2(a2) {
    var x2 = a2[0];
    var y2 = a2[1];
    var z = a2[2];
    var w2 = a2[3];
    return Math.sqrt(x2 * x2 + y2 * y2 + z * z + w2 * w2);
  }
  function squaredLength2(a2) {
    var x2 = a2[0];
    var y2 = a2[1];
    var z = a2[2];
    var w2 = a2[3];
    return x2 * x2 + y2 * y2 + z * z + w2 * w2;
  }
  function normalize2(out, a2) {
    var x2 = a2[0];
    var y2 = a2[1];
    var z = a2[2];
    var w2 = a2[3];
    var len5 = x2 * x2 + y2 * y2 + z * z + w2 * w2;
    if (len5 > 0) {
      len5 = 1 / Math.sqrt(len5);
    }
    out[0] = x2 * len5;
    out[1] = y2 * len5;
    out[2] = z * len5;
    out[3] = w2 * len5;
    return out;
  }
  function dot2(a2, b2) {
    return a2[0] * b2[0] + a2[1] * b2[1] + a2[2] * b2[2] + a2[3] * b2[3];
  }
  function lerp2(out, a2, b2, t2) {
    var ax = a2[0];
    var ay = a2[1];
    var az = a2[2];
    var aw = a2[3];
    out[0] = ax + t2 * (b2[0] - ax);
    out[1] = ay + t2 * (b2[1] - ay);
    out[2] = az + t2 * (b2[2] - az);
    out[3] = aw + t2 * (b2[3] - aw);
    return out;
  }
  function exactEquals3(a2, b2) {
    return a2[0] === b2[0] && a2[1] === b2[1] && a2[2] === b2[2] && a2[3] === b2[3];
  }
  var forEach2 = function() {
    var vec = create4();
    return function(a2, stride, offset2, count, fn, arg) {
      var i2, l2;
      if (!stride) {
        stride = 4;
      }
      if (!offset2) {
        offset2 = 0;
      }
      if (count) {
        l2 = Math.min(count * stride + offset2, a2.length);
      } else {
        l2 = a2.length;
      }
      for (i2 = offset2; i2 < l2; i2 += stride) {
        vec[0] = a2[i2];
        vec[1] = a2[i2 + 1];
        vec[2] = a2[i2 + 2];
        vec[3] = a2[i2 + 3];
        fn(vec, vec, arg);
        a2[i2] = vec[0];
        a2[i2 + 1] = vec[1];
        a2[i2 + 2] = vec[2];
        a2[i2 + 3] = vec[3];
      }
      return a2;
    };
  }();

  // node_modules/gl-matrix/esm/quat.js
  function create5() {
    var out = new ARRAY_TYPE(4);
    if (ARRAY_TYPE != Float32Array) {
      out[0] = 0;
      out[1] = 0;
      out[2] = 0;
    }
    out[3] = 1;
    return out;
  }
  function identity2(out) {
    out[0] = 0;
    out[1] = 0;
    out[2] = 0;
    out[3] = 1;
    return out;
  }
  function setAxisAngle(out, axis, rad) {
    rad = rad * 0.5;
    var s = Math.sin(rad);
    out[0] = s * axis[0];
    out[1] = s * axis[1];
    out[2] = s * axis[2];
    out[3] = Math.cos(rad);
    return out;
  }
  function getAxisAngle(out_axis, q) {
    var rad = Math.acos(q[3]) * 2;
    var s = Math.sin(rad / 2);
    if (s > EPSILON) {
      out_axis[0] = q[0] / s;
      out_axis[1] = q[1] / s;
      out_axis[2] = q[2] / s;
    } else {
      out_axis[0] = 1;
      out_axis[1] = 0;
      out_axis[2] = 0;
    }
    return rad;
  }
  function getAngle(a2, b2) {
    var dotproduct = dot3(a2, b2);
    return Math.acos(2 * dotproduct * dotproduct - 1);
  }
  function multiply3(out, a2, b2) {
    var ax = a2[0], ay = a2[1], az = a2[2], aw = a2[3];
    var bx = b2[0], by = b2[1], bz = b2[2], bw = b2[3];
    out[0] = ax * bw + aw * bx + ay * bz - az * by;
    out[1] = ay * bw + aw * by + az * bx - ax * bz;
    out[2] = az * bw + aw * bz + ax * by - ay * bx;
    out[3] = aw * bw - ax * bx - ay * by - az * bz;
    return out;
  }
  function rotateX3(out, a2, rad) {
    rad *= 0.5;
    var ax = a2[0], ay = a2[1], az = a2[2], aw = a2[3];
    var bx = Math.sin(rad), bw = Math.cos(rad);
    out[0] = ax * bw + aw * bx;
    out[1] = ay * bw + az * bx;
    out[2] = az * bw - ay * bx;
    out[3] = aw * bw - ax * bx;
    return out;
  }
  function rotateY3(out, a2, rad) {
    rad *= 0.5;
    var ax = a2[0], ay = a2[1], az = a2[2], aw = a2[3];
    var by = Math.sin(rad), bw = Math.cos(rad);
    out[0] = ax * bw - az * by;
    out[1] = ay * bw + aw * by;
    out[2] = az * bw + ax * by;
    out[3] = aw * bw - ay * by;
    return out;
  }
  function rotateZ3(out, a2, rad) {
    rad *= 0.5;
    var ax = a2[0], ay = a2[1], az = a2[2], aw = a2[3];
    var bz = Math.sin(rad), bw = Math.cos(rad);
    out[0] = ax * bw + ay * bz;
    out[1] = ay * bw - ax * bz;
    out[2] = az * bw + aw * bz;
    out[3] = aw * bw - az * bz;
    return out;
  }
  function calculateW(out, a2) {
    var x2 = a2[0], y2 = a2[1], z = a2[2];
    out[0] = x2;
    out[1] = y2;
    out[2] = z;
    out[3] = Math.sqrt(Math.abs(1 - x2 * x2 - y2 * y2 - z * z));
    return out;
  }
  function exp(out, a2) {
    var x2 = a2[0], y2 = a2[1], z = a2[2], w2 = a2[3];
    var r2 = Math.sqrt(x2 * x2 + y2 * y2 + z * z);
    var et = Math.exp(w2);
    var s = r2 > 0 ? et * Math.sin(r2) / r2 : 0;
    out[0] = x2 * s;
    out[1] = y2 * s;
    out[2] = z * s;
    out[3] = et * Math.cos(r2);
    return out;
  }
  function ln(out, a2) {
    var x2 = a2[0], y2 = a2[1], z = a2[2], w2 = a2[3];
    var r2 = Math.sqrt(x2 * x2 + y2 * y2 + z * z);
    var t2 = r2 > 0 ? Math.atan2(r2, w2) / r2 : 0;
    out[0] = x2 * t2;
    out[1] = y2 * t2;
    out[2] = z * t2;
    out[3] = 0.5 * Math.log(x2 * x2 + y2 * y2 + z * z + w2 * w2);
    return out;
  }
  function pow(out, a2, b2) {
    ln(out, a2);
    scale4(out, out, b2);
    exp(out, out);
    return out;
  }
  function slerp2(out, a2, b2, t2) {
    var ax = a2[0], ay = a2[1], az = a2[2], aw = a2[3];
    var bx = b2[0], by = b2[1], bz = b2[2], bw = b2[3];
    var omega, cosom, sinom, scale0, scale1;
    cosom = ax * bx + ay * by + az * bz + aw * bw;
    if (cosom < 0) {
      cosom = -cosom;
      bx = -bx;
      by = -by;
      bz = -bz;
      bw = -bw;
    }
    if (1 - cosom > EPSILON) {
      omega = Math.acos(cosom);
      sinom = Math.sin(omega);
      scale0 = Math.sin((1 - t2) * omega) / sinom;
      scale1 = Math.sin(t2 * omega) / sinom;
    } else {
      scale0 = 1 - t2;
      scale1 = t2;
    }
    out[0] = scale0 * ax + scale1 * bx;
    out[1] = scale0 * ay + scale1 * by;
    out[2] = scale0 * az + scale1 * bz;
    out[3] = scale0 * aw + scale1 * bw;
    return out;
  }
  function random2(out) {
    var u1 = RANDOM();
    var u2 = RANDOM();
    var u3 = RANDOM();
    var sqrt1MinusU1 = Math.sqrt(1 - u1);
    var sqrtU1 = Math.sqrt(u1);
    out[0] = sqrt1MinusU1 * Math.sin(2 * Math.PI * u2);
    out[1] = sqrt1MinusU1 * Math.cos(2 * Math.PI * u2);
    out[2] = sqrtU1 * Math.sin(2 * Math.PI * u3);
    out[3] = sqrtU1 * Math.cos(2 * Math.PI * u3);
    return out;
  }
  function invert2(out, a2) {
    var a0 = a2[0], a1 = a2[1], a22 = a2[2], a3 = a2[3];
    var dot6 = a0 * a0 + a1 * a1 + a22 * a22 + a3 * a3;
    var invDot = dot6 ? 1 / dot6 : 0;
    out[0] = -a0 * invDot;
    out[1] = -a1 * invDot;
    out[2] = -a22 * invDot;
    out[3] = a3 * invDot;
    return out;
  }
  function conjugate(out, a2) {
    out[0] = -a2[0];
    out[1] = -a2[1];
    out[2] = -a2[2];
    out[3] = a2[3];
    return out;
  }
  function fromMat3(out, m2) {
    var fTrace = m2[0] + m2[4] + m2[8];
    var fRoot;
    if (fTrace > 0) {
      fRoot = Math.sqrt(fTrace + 1);
      out[3] = 0.5 * fRoot;
      fRoot = 0.5 / fRoot;
      out[0] = (m2[5] - m2[7]) * fRoot;
      out[1] = (m2[6] - m2[2]) * fRoot;
      out[2] = (m2[1] - m2[3]) * fRoot;
    } else {
      var i2 = 0;
      if (m2[4] > m2[0])
        i2 = 1;
      if (m2[8] > m2[i2 * 3 + i2])
        i2 = 2;
      var j2 = (i2 + 1) % 3;
      var k = (i2 + 2) % 3;
      fRoot = Math.sqrt(m2[i2 * 3 + i2] - m2[j2 * 3 + j2] - m2[k * 3 + k] + 1);
      out[i2] = 0.5 * fRoot;
      fRoot = 0.5 / fRoot;
      out[3] = (m2[j2 * 3 + k] - m2[k * 3 + j2]) * fRoot;
      out[j2] = (m2[j2 * 3 + i2] + m2[i2 * 3 + j2]) * fRoot;
      out[k] = (m2[k * 3 + i2] + m2[i2 * 3 + k]) * fRoot;
    }
    return out;
  }
  function fromEuler(out, x2, y2, z) {
    var order = arguments.length > 4 && arguments[4] !== void 0 ? arguments[4] : ANGLE_ORDER;
    var halfToRad = Math.PI / 360;
    x2 *= halfToRad;
    z *= halfToRad;
    y2 *= halfToRad;
    var sx = Math.sin(x2);
    var cx = Math.cos(x2);
    var sy = Math.sin(y2);
    var cy = Math.cos(y2);
    var sz = Math.sin(z);
    var cz = Math.cos(z);
    switch (order) {
      case "xyz":
        out[0] = sx * cy * cz + cx * sy * sz;
        out[1] = cx * sy * cz - sx * cy * sz;
        out[2] = cx * cy * sz + sx * sy * cz;
        out[3] = cx * cy * cz - sx * sy * sz;
        break;
      case "xzy":
        out[0] = sx * cy * cz - cx * sy * sz;
        out[1] = cx * sy * cz - sx * cy * sz;
        out[2] = cx * cy * sz + sx * sy * cz;
        out[3] = cx * cy * cz + sx * sy * sz;
        break;
      case "yxz":
        out[0] = sx * cy * cz + cx * sy * sz;
        out[1] = cx * sy * cz - sx * cy * sz;
        out[2] = cx * cy * sz - sx * sy * cz;
        out[3] = cx * cy * cz + sx * sy * sz;
        break;
      case "yzx":
        out[0] = sx * cy * cz + cx * sy * sz;
        out[1] = cx * sy * cz + sx * cy * sz;
        out[2] = cx * cy * sz - sx * sy * cz;
        out[3] = cx * cy * cz - sx * sy * sz;
        break;
      case "zxy":
        out[0] = sx * cy * cz - cx * sy * sz;
        out[1] = cx * sy * cz + sx * cy * sz;
        out[2] = cx * cy * sz + sx * sy * cz;
        out[3] = cx * cy * cz - sx * sy * sz;
        break;
      case "zyx":
        out[0] = sx * cy * cz - cx * sy * sz;
        out[1] = cx * sy * cz + sx * cy * sz;
        out[2] = cx * cy * sz - sx * sy * cz;
        out[3] = cx * cy * cz + sx * sy * sz;
        break;
      default:
        throw new Error("Unknown angle order " + order);
    }
    return out;
  }
  function str3(a2) {
    return "quat(" + a2[0] + ", " + a2[1] + ", " + a2[2] + ", " + a2[3] + ")";
  }
  var clone4 = clone3;
  var fromValues4 = fromValues3;
  var copy4 = copy3;
  var set4 = set3;
  var add4 = add3;
  var mul3 = multiply3;
  var scale4 = scale3;
  var dot3 = dot2;
  var lerp3 = lerp2;
  var length3 = length2;
  var len2 = length3;
  var squaredLength3 = squaredLength2;
  var sqrLen2 = squaredLength3;
  var normalize3 = normalize2;
  var exactEquals4 = exactEquals3;
  function equals3(a2, b2) {
    return Math.abs(dot2(a2, b2)) >= 1 - EPSILON;
  }
  var rotationTo = function() {
    var tmpvec3 = create3();
    var xUnitVec3 = fromValues2(1, 0, 0);
    var yUnitVec3 = fromValues2(0, 1, 0);
    return function(out, a2, b2) {
      var dot6 = dot(a2, b2);
      if (dot6 < -0.999999) {
        cross(tmpvec3, xUnitVec3, a2);
        if (len(tmpvec3) < 1e-6)
          cross(tmpvec3, yUnitVec3, a2);
        normalize(tmpvec3, tmpvec3);
        setAxisAngle(out, tmpvec3, Math.PI);
        return out;
      } else if (dot6 > 0.999999) {
        out[0] = 0;
        out[1] = 0;
        out[2] = 0;
        out[3] = 1;
        return out;
      } else {
        cross(tmpvec3, a2, b2);
        out[0] = tmpvec3[0];
        out[1] = tmpvec3[1];
        out[2] = tmpvec3[2];
        out[3] = 1 + dot6;
        return normalize3(out, out);
      }
    };
  }();
  var sqlerp = function() {
    var temp1 = create5();
    var temp2 = create5();
    return function(out, a2, b2, c2, d2, t2) {
      slerp2(temp1, a2, d2, t2);
      slerp2(temp2, b2, c2, t2);
      slerp2(out, temp1, temp2, 2 * t2 * (1 - t2));
      return out;
    };
  }();
  var setAxes = function() {
    var matr = create();
    return function(out, view, right, up) {
      matr[0] = right[0];
      matr[3] = right[1];
      matr[6] = right[2];
      matr[1] = up[0];
      matr[4] = up[1];
      matr[7] = up[2];
      matr[2] = -view[0];
      matr[5] = -view[1];
      matr[8] = -view[2];
      return normalize3(out, fromMat3(out, matr));
    };
  }();

  // node_modules/gl-matrix/esm/quat2.js
  var quat2_exports = {};
  __export(quat2_exports, {
    add: () => add5,
    clone: () => clone5,
    conjugate: () => conjugate2,
    copy: () => copy5,
    create: () => create6,
    dot: () => dot4,
    equals: () => equals4,
    exactEquals: () => exactEquals5,
    fromMat4: () => fromMat4,
    fromRotation: () => fromRotation2,
    fromRotationTranslation: () => fromRotationTranslation2,
    fromRotationTranslationValues: () => fromRotationTranslationValues,
    fromTranslation: () => fromTranslation2,
    fromValues: () => fromValues5,
    getDual: () => getDual,
    getReal: () => getReal,
    getTranslation: () => getTranslation2,
    identity: () => identity3,
    invert: () => invert3,
    len: () => len3,
    length: () => length4,
    lerp: () => lerp4,
    mul: () => mul4,
    multiply: () => multiply4,
    normalize: () => normalize4,
    rotateAroundAxis: () => rotateAroundAxis,
    rotateByQuatAppend: () => rotateByQuatAppend,
    rotateByQuatPrepend: () => rotateByQuatPrepend,
    rotateX: () => rotateX4,
    rotateY: () => rotateY4,
    rotateZ: () => rotateZ4,
    scale: () => scale5,
    set: () => set5,
    setDual: () => setDual,
    setReal: () => setReal,
    sqrLen: () => sqrLen3,
    squaredLength: () => squaredLength4,
    str: () => str4,
    translate: () => translate2
  });
  function create6() {
    var dq = new ARRAY_TYPE(8);
    if (ARRAY_TYPE != Float32Array) {
      dq[0] = 0;
      dq[1] = 0;
      dq[2] = 0;
      dq[4] = 0;
      dq[5] = 0;
      dq[6] = 0;
      dq[7] = 0;
    }
    dq[3] = 1;
    return dq;
  }
  function clone5(a2) {
    var dq = new ARRAY_TYPE(8);
    dq[0] = a2[0];
    dq[1] = a2[1];
    dq[2] = a2[2];
    dq[3] = a2[3];
    dq[4] = a2[4];
    dq[5] = a2[5];
    dq[6] = a2[6];
    dq[7] = a2[7];
    return dq;
  }
  function fromValues5(x1, y1, z1, w1, x2, y2, z2, w2) {
    var dq = new ARRAY_TYPE(8);
    dq[0] = x1;
    dq[1] = y1;
    dq[2] = z1;
    dq[3] = w1;
    dq[4] = x2;
    dq[5] = y2;
    dq[6] = z2;
    dq[7] = w2;
    return dq;
  }
  function fromRotationTranslationValues(x1, y1, z1, w1, x2, y2, z2) {
    var dq = new ARRAY_TYPE(8);
    dq[0] = x1;
    dq[1] = y1;
    dq[2] = z1;
    dq[3] = w1;
    var ax = x2 * 0.5, ay = y2 * 0.5, az = z2 * 0.5;
    dq[4] = ax * w1 + ay * z1 - az * y1;
    dq[5] = ay * w1 + az * x1 - ax * z1;
    dq[6] = az * w1 + ax * y1 - ay * x1;
    dq[7] = -ax * x1 - ay * y1 - az * z1;
    return dq;
  }
  function fromRotationTranslation2(out, q, t2) {
    var ax = t2[0] * 0.5, ay = t2[1] * 0.5, az = t2[2] * 0.5, bx = q[0], by = q[1], bz = q[2], bw = q[3];
    out[0] = bx;
    out[1] = by;
    out[2] = bz;
    out[3] = bw;
    out[4] = ax * bw + ay * bz - az * by;
    out[5] = ay * bw + az * bx - ax * bz;
    out[6] = az * bw + ax * by - ay * bx;
    out[7] = -ax * bx - ay * by - az * bz;
    return out;
  }
  function fromTranslation2(out, t2) {
    out[0] = 0;
    out[1] = 0;
    out[2] = 0;
    out[3] = 1;
    out[4] = t2[0] * 0.5;
    out[5] = t2[1] * 0.5;
    out[6] = t2[2] * 0.5;
    out[7] = 0;
    return out;
  }
  function fromRotation2(out, q) {
    out[0] = q[0];
    out[1] = q[1];
    out[2] = q[2];
    out[3] = q[3];
    out[4] = 0;
    out[5] = 0;
    out[6] = 0;
    out[7] = 0;
    return out;
  }
  function fromMat4(out, a2) {
    var outer = create5();
    getRotation(outer, a2);
    var t2 = new ARRAY_TYPE(3);
    getTranslation(t2, a2);
    fromRotationTranslation2(out, outer, t2);
    return out;
  }
  function copy5(out, a2) {
    out[0] = a2[0];
    out[1] = a2[1];
    out[2] = a2[2];
    out[3] = a2[3];
    out[4] = a2[4];
    out[5] = a2[5];
    out[6] = a2[6];
    out[7] = a2[7];
    return out;
  }
  function identity3(out) {
    out[0] = 0;
    out[1] = 0;
    out[2] = 0;
    out[3] = 1;
    out[4] = 0;
    out[5] = 0;
    out[6] = 0;
    out[7] = 0;
    return out;
  }
  function set5(out, x1, y1, z1, w1, x2, y2, z2, w2) {
    out[0] = x1;
    out[1] = y1;
    out[2] = z1;
    out[3] = w1;
    out[4] = x2;
    out[5] = y2;
    out[6] = z2;
    out[7] = w2;
    return out;
  }
  var getReal = copy4;
  function getDual(out, a2) {
    out[0] = a2[4];
    out[1] = a2[5];
    out[2] = a2[6];
    out[3] = a2[7];
    return out;
  }
  var setReal = copy4;
  function setDual(out, q) {
    out[4] = q[0];
    out[5] = q[1];
    out[6] = q[2];
    out[7] = q[3];
    return out;
  }
  function getTranslation2(out, a2) {
    var ax = a2[4], ay = a2[5], az = a2[6], aw = a2[7], bx = -a2[0], by = -a2[1], bz = -a2[2], bw = a2[3];
    out[0] = (ax * bw + aw * bx + ay * bz - az * by) * 2;
    out[1] = (ay * bw + aw * by + az * bx - ax * bz) * 2;
    out[2] = (az * bw + aw * bz + ax * by - ay * bx) * 2;
    return out;
  }
  function translate2(out, a2, v2) {
    var ax1 = a2[0], ay1 = a2[1], az1 = a2[2], aw1 = a2[3], bx1 = v2[0] * 0.5, by1 = v2[1] * 0.5, bz1 = v2[2] * 0.5, ax2 = a2[4], ay2 = a2[5], az2 = a2[6], aw2 = a2[7];
    out[0] = ax1;
    out[1] = ay1;
    out[2] = az1;
    out[3] = aw1;
    out[4] = aw1 * bx1 + ay1 * bz1 - az1 * by1 + ax2;
    out[5] = aw1 * by1 + az1 * bx1 - ax1 * bz1 + ay2;
    out[6] = aw1 * bz1 + ax1 * by1 - ay1 * bx1 + az2;
    out[7] = -ax1 * bx1 - ay1 * by1 - az1 * bz1 + aw2;
    return out;
  }
  function rotateX4(out, a2, rad) {
    var bx = -a2[0], by = -a2[1], bz = -a2[2], bw = a2[3], ax = a2[4], ay = a2[5], az = a2[6], aw = a2[7], ax1 = ax * bw + aw * bx + ay * bz - az * by, ay1 = ay * bw + aw * by + az * bx - ax * bz, az1 = az * bw + aw * bz + ax * by - ay * bx, aw1 = aw * bw - ax * bx - ay * by - az * bz;
    rotateX3(out, a2, rad);
    bx = out[0];
    by = out[1];
    bz = out[2];
    bw = out[3];
    out[4] = ax1 * bw + aw1 * bx + ay1 * bz - az1 * by;
    out[5] = ay1 * bw + aw1 * by + az1 * bx - ax1 * bz;
    out[6] = az1 * bw + aw1 * bz + ax1 * by - ay1 * bx;
    out[7] = aw1 * bw - ax1 * bx - ay1 * by - az1 * bz;
    return out;
  }
  function rotateY4(out, a2, rad) {
    var bx = -a2[0], by = -a2[1], bz = -a2[2], bw = a2[3], ax = a2[4], ay = a2[5], az = a2[6], aw = a2[7], ax1 = ax * bw + aw * bx + ay * bz - az * by, ay1 = ay * bw + aw * by + az * bx - ax * bz, az1 = az * bw + aw * bz + ax * by - ay * bx, aw1 = aw * bw - ax * bx - ay * by - az * bz;
    rotateY3(out, a2, rad);
    bx = out[0];
    by = out[1];
    bz = out[2];
    bw = out[3];
    out[4] = ax1 * bw + aw1 * bx + ay1 * bz - az1 * by;
    out[5] = ay1 * bw + aw1 * by + az1 * bx - ax1 * bz;
    out[6] = az1 * bw + aw1 * bz + ax1 * by - ay1 * bx;
    out[7] = aw1 * bw - ax1 * bx - ay1 * by - az1 * bz;
    return out;
  }
  function rotateZ4(out, a2, rad) {
    var bx = -a2[0], by = -a2[1], bz = -a2[2], bw = a2[3], ax = a2[4], ay = a2[5], az = a2[6], aw = a2[7], ax1 = ax * bw + aw * bx + ay * bz - az * by, ay1 = ay * bw + aw * by + az * bx - ax * bz, az1 = az * bw + aw * bz + ax * by - ay * bx, aw1 = aw * bw - ax * bx - ay * by - az * bz;
    rotateZ3(out, a2, rad);
    bx = out[0];
    by = out[1];
    bz = out[2];
    bw = out[3];
    out[4] = ax1 * bw + aw1 * bx + ay1 * bz - az1 * by;
    out[5] = ay1 * bw + aw1 * by + az1 * bx - ax1 * bz;
    out[6] = az1 * bw + aw1 * bz + ax1 * by - ay1 * bx;
    out[7] = aw1 * bw - ax1 * bx - ay1 * by - az1 * bz;
    return out;
  }
  function rotateByQuatAppend(out, a2, q) {
    var qx = q[0], qy = q[1], qz = q[2], qw = q[3], ax = a2[0], ay = a2[1], az = a2[2], aw = a2[3];
    out[0] = ax * qw + aw * qx + ay * qz - az * qy;
    out[1] = ay * qw + aw * qy + az * qx - ax * qz;
    out[2] = az * qw + aw * qz + ax * qy - ay * qx;
    out[3] = aw * qw - ax * qx - ay * qy - az * qz;
    ax = a2[4];
    ay = a2[5];
    az = a2[6];
    aw = a2[7];
    out[4] = ax * qw + aw * qx + ay * qz - az * qy;
    out[5] = ay * qw + aw * qy + az * qx - ax * qz;
    out[6] = az * qw + aw * qz + ax * qy - ay * qx;
    out[7] = aw * qw - ax * qx - ay * qy - az * qz;
    return out;
  }
  function rotateByQuatPrepend(out, q, a2) {
    var qx = q[0], qy = q[1], qz = q[2], qw = q[3], bx = a2[0], by = a2[1], bz = a2[2], bw = a2[3];
    out[0] = qx * bw + qw * bx + qy * bz - qz * by;
    out[1] = qy * bw + qw * by + qz * bx - qx * bz;
    out[2] = qz * bw + qw * bz + qx * by - qy * bx;
    out[3] = qw * bw - qx * bx - qy * by - qz * bz;
    bx = a2[4];
    by = a2[5];
    bz = a2[6];
    bw = a2[7];
    out[4] = qx * bw + qw * bx + qy * bz - qz * by;
    out[5] = qy * bw + qw * by + qz * bx - qx * bz;
    out[6] = qz * bw + qw * bz + qx * by - qy * bx;
    out[7] = qw * bw - qx * bx - qy * by - qz * bz;
    return out;
  }
  function rotateAroundAxis(out, a2, axis, rad) {
    if (Math.abs(rad) < EPSILON) {
      return copy5(out, a2);
    }
    var axisLength = Math.sqrt(axis[0] * axis[0] + axis[1] * axis[1] + axis[2] * axis[2]);
    rad = rad * 0.5;
    var s = Math.sin(rad);
    var bx = s * axis[0] / axisLength;
    var by = s * axis[1] / axisLength;
    var bz = s * axis[2] / axisLength;
    var bw = Math.cos(rad);
    var ax1 = a2[0], ay1 = a2[1], az1 = a2[2], aw1 = a2[3];
    out[0] = ax1 * bw + aw1 * bx + ay1 * bz - az1 * by;
    out[1] = ay1 * bw + aw1 * by + az1 * bx - ax1 * bz;
    out[2] = az1 * bw + aw1 * bz + ax1 * by - ay1 * bx;
    out[3] = aw1 * bw - ax1 * bx - ay1 * by - az1 * bz;
    var ax = a2[4], ay = a2[5], az = a2[6], aw = a2[7];
    out[4] = ax * bw + aw * bx + ay * bz - az * by;
    out[5] = ay * bw + aw * by + az * bx - ax * bz;
    out[6] = az * bw + aw * bz + ax * by - ay * bx;
    out[7] = aw * bw - ax * bx - ay * by - az * bz;
    return out;
  }
  function add5(out, a2, b2) {
    out[0] = a2[0] + b2[0];
    out[1] = a2[1] + b2[1];
    out[2] = a2[2] + b2[2];
    out[3] = a2[3] + b2[3];
    out[4] = a2[4] + b2[4];
    out[5] = a2[5] + b2[5];
    out[6] = a2[6] + b2[6];
    out[7] = a2[7] + b2[7];
    return out;
  }
  function multiply4(out, a2, b2) {
    var ax0 = a2[0], ay0 = a2[1], az0 = a2[2], aw0 = a2[3], bx1 = b2[4], by1 = b2[5], bz1 = b2[6], bw1 = b2[7], ax1 = a2[4], ay1 = a2[5], az1 = a2[6], aw1 = a2[7], bx0 = b2[0], by0 = b2[1], bz0 = b2[2], bw0 = b2[3];
    out[0] = ax0 * bw0 + aw0 * bx0 + ay0 * bz0 - az0 * by0;
    out[1] = ay0 * bw0 + aw0 * by0 + az0 * bx0 - ax0 * bz0;
    out[2] = az0 * bw0 + aw0 * bz0 + ax0 * by0 - ay0 * bx0;
    out[3] = aw0 * bw0 - ax0 * bx0 - ay0 * by0 - az0 * bz0;
    out[4] = ax0 * bw1 + aw0 * bx1 + ay0 * bz1 - az0 * by1 + ax1 * bw0 + aw1 * bx0 + ay1 * bz0 - az1 * by0;
    out[5] = ay0 * bw1 + aw0 * by1 + az0 * bx1 - ax0 * bz1 + ay1 * bw0 + aw1 * by0 + az1 * bx0 - ax1 * bz0;
    out[6] = az0 * bw1 + aw0 * bz1 + ax0 * by1 - ay0 * bx1 + az1 * bw0 + aw1 * bz0 + ax1 * by0 - ay1 * bx0;
    out[7] = aw0 * bw1 - ax0 * bx1 - ay0 * by1 - az0 * bz1 + aw1 * bw0 - ax1 * bx0 - ay1 * by0 - az1 * bz0;
    return out;
  }
  var mul4 = multiply4;
  function scale5(out, a2, b2) {
    out[0] = a2[0] * b2;
    out[1] = a2[1] * b2;
    out[2] = a2[2] * b2;
    out[3] = a2[3] * b2;
    out[4] = a2[4] * b2;
    out[5] = a2[5] * b2;
    out[6] = a2[6] * b2;
    out[7] = a2[7] * b2;
    return out;
  }
  var dot4 = dot3;
  function lerp4(out, a2, b2, t2) {
    var mt = 1 - t2;
    if (dot4(a2, b2) < 0)
      t2 = -t2;
    out[0] = a2[0] * mt + b2[0] * t2;
    out[1] = a2[1] * mt + b2[1] * t2;
    out[2] = a2[2] * mt + b2[2] * t2;
    out[3] = a2[3] * mt + b2[3] * t2;
    out[4] = a2[4] * mt + b2[4] * t2;
    out[5] = a2[5] * mt + b2[5] * t2;
    out[6] = a2[6] * mt + b2[6] * t2;
    out[7] = a2[7] * mt + b2[7] * t2;
    return out;
  }
  function invert3(out, a2) {
    var sqlen = squaredLength4(a2);
    out[0] = -a2[0] / sqlen;
    out[1] = -a2[1] / sqlen;
    out[2] = -a2[2] / sqlen;
    out[3] = a2[3] / sqlen;
    out[4] = -a2[4] / sqlen;
    out[5] = -a2[5] / sqlen;
    out[6] = -a2[6] / sqlen;
    out[7] = a2[7] / sqlen;
    return out;
  }
  function conjugate2(out, a2) {
    out[0] = -a2[0];
    out[1] = -a2[1];
    out[2] = -a2[2];
    out[3] = a2[3];
    out[4] = -a2[4];
    out[5] = -a2[5];
    out[6] = -a2[6];
    out[7] = a2[7];
    return out;
  }
  var length4 = length3;
  var len3 = length4;
  var squaredLength4 = squaredLength3;
  var sqrLen3 = squaredLength4;
  function normalize4(out, a2) {
    var magnitude = squaredLength4(a2);
    if (magnitude > 0) {
      magnitude = Math.sqrt(magnitude);
      var a0 = a2[0] / magnitude;
      var a1 = a2[1] / magnitude;
      var a22 = a2[2] / magnitude;
      var a3 = a2[3] / magnitude;
      var b0 = a2[4];
      var b1 = a2[5];
      var b2 = a2[6];
      var b3 = a2[7];
      var a_dot_b = a0 * b0 + a1 * b1 + a22 * b2 + a3 * b3;
      out[0] = a0;
      out[1] = a1;
      out[2] = a22;
      out[3] = a3;
      out[4] = (b0 - a0 * a_dot_b) / magnitude;
      out[5] = (b1 - a1 * a_dot_b) / magnitude;
      out[6] = (b2 - a22 * a_dot_b) / magnitude;
      out[7] = (b3 - a3 * a_dot_b) / magnitude;
    }
    return out;
  }
  function str4(a2) {
    return "quat2(" + a2[0] + ", " + a2[1] + ", " + a2[2] + ", " + a2[3] + ", " + a2[4] + ", " + a2[5] + ", " + a2[6] + ", " + a2[7] + ")";
  }
  function exactEquals5(a2, b2) {
    return a2[0] === b2[0] && a2[1] === b2[1] && a2[2] === b2[2] && a2[3] === b2[3] && a2[4] === b2[4] && a2[5] === b2[5] && a2[6] === b2[6] && a2[7] === b2[7];
  }
  function equals4(a2, b2) {
    var a0 = a2[0], a1 = a2[1], a22 = a2[2], a3 = a2[3], a4 = a2[4], a5 = a2[5], a6 = a2[6], a7 = a2[7];
    var b0 = b2[0], b1 = b2[1], b22 = b2[2], b3 = b2[3], b4 = b2[4], b5 = b2[5], b6 = b2[6], b7 = b2[7];
    return Math.abs(a0 - b0) <= EPSILON * Math.max(1, Math.abs(a0), Math.abs(b0)) && Math.abs(a1 - b1) <= EPSILON * Math.max(1, Math.abs(a1), Math.abs(b1)) && Math.abs(a22 - b22) <= EPSILON * Math.max(1, Math.abs(a22), Math.abs(b22)) && Math.abs(a3 - b3) <= EPSILON * Math.max(1, Math.abs(a3), Math.abs(b3)) && Math.abs(a4 - b4) <= EPSILON * Math.max(1, Math.abs(a4), Math.abs(b4)) && Math.abs(a5 - b5) <= EPSILON * Math.max(1, Math.abs(a5), Math.abs(b5)) && Math.abs(a6 - b6) <= EPSILON * Math.max(1, Math.abs(a6), Math.abs(b6)) && Math.abs(a7 - b7) <= EPSILON * Math.max(1, Math.abs(a7), Math.abs(b7));
  }

  // node_modules/gl-matrix/esm/vec2.js
  var vec2_exports = {};
  __export(vec2_exports, {
    add: () => add6,
    angle: () => angle2,
    ceil: () => ceil2,
    clone: () => clone6,
    copy: () => copy6,
    create: () => create7,
    cross: () => cross2,
    dist: () => dist2,
    distance: () => distance2,
    div: () => div2,
    divide: () => divide2,
    dot: () => dot5,
    equals: () => equals5,
    exactEquals: () => exactEquals6,
    floor: () => floor2,
    forEach: () => forEach3,
    fromValues: () => fromValues6,
    inverse: () => inverse2,
    len: () => len4,
    length: () => length5,
    lerp: () => lerp5,
    max: () => max2,
    min: () => min2,
    mul: () => mul5,
    multiply: () => multiply5,
    negate: () => negate2,
    normalize: () => normalize5,
    random: () => random3,
    rotate: () => rotate2,
    round: () => round3,
    scale: () => scale6,
    scaleAndAdd: () => scaleAndAdd2,
    set: () => set6,
    signedAngle: () => signedAngle,
    sqrDist: () => sqrDist2,
    sqrLen: () => sqrLen4,
    squaredDistance: () => squaredDistance2,
    squaredLength: () => squaredLength5,
    str: () => str5,
    sub: () => sub3,
    subtract: () => subtract3,
    transformMat2: () => transformMat2,
    transformMat2d: () => transformMat2d,
    transformMat3: () => transformMat32,
    transformMat4: () => transformMat42,
    zero: () => zero2
  });
  function create7() {
    var out = new ARRAY_TYPE(2);
    if (ARRAY_TYPE != Float32Array) {
      out[0] = 0;
      out[1] = 0;
    }
    return out;
  }
  function clone6(a2) {
    var out = new ARRAY_TYPE(2);
    out[0] = a2[0];
    out[1] = a2[1];
    return out;
  }
  function fromValues6(x2, y2) {
    var out = new ARRAY_TYPE(2);
    out[0] = x2;
    out[1] = y2;
    return out;
  }
  function copy6(out, a2) {
    out[0] = a2[0];
    out[1] = a2[1];
    return out;
  }
  function set6(out, x2, y2) {
    out[0] = x2;
    out[1] = y2;
    return out;
  }
  function add6(out, a2, b2) {
    out[0] = a2[0] + b2[0];
    out[1] = a2[1] + b2[1];
    return out;
  }
  function subtract3(out, a2, b2) {
    out[0] = a2[0] - b2[0];
    out[1] = a2[1] - b2[1];
    return out;
  }
  function multiply5(out, a2, b2) {
    out[0] = a2[0] * b2[0];
    out[1] = a2[1] * b2[1];
    return out;
  }
  function divide2(out, a2, b2) {
    out[0] = a2[0] / b2[0];
    out[1] = a2[1] / b2[1];
    return out;
  }
  function ceil2(out, a2) {
    out[0] = Math.ceil(a2[0]);
    out[1] = Math.ceil(a2[1]);
    return out;
  }
  function floor2(out, a2) {
    out[0] = Math.floor(a2[0]);
    out[1] = Math.floor(a2[1]);
    return out;
  }
  function min2(out, a2, b2) {
    out[0] = Math.min(a2[0], b2[0]);
    out[1] = Math.min(a2[1], b2[1]);
    return out;
  }
  function max2(out, a2, b2) {
    out[0] = Math.max(a2[0], b2[0]);
    out[1] = Math.max(a2[1], b2[1]);
    return out;
  }
  function round3(out, a2) {
    out[0] = round(a2[0]);
    out[1] = round(a2[1]);
    return out;
  }
  function scale6(out, a2, b2) {
    out[0] = a2[0] * b2;
    out[1] = a2[1] * b2;
    return out;
  }
  function scaleAndAdd2(out, a2, b2, scale7) {
    out[0] = a2[0] + b2[0] * scale7;
    out[1] = a2[1] + b2[1] * scale7;
    return out;
  }
  function distance2(a2, b2) {
    var x2 = b2[0] - a2[0], y2 = b2[1] - a2[1];
    return Math.sqrt(x2 * x2 + y2 * y2);
  }
  function squaredDistance2(a2, b2) {
    var x2 = b2[0] - a2[0], y2 = b2[1] - a2[1];
    return x2 * x2 + y2 * y2;
  }
  function length5(a2) {
    var x2 = a2[0], y2 = a2[1];
    return Math.sqrt(x2 * x2 + y2 * y2);
  }
  function squaredLength5(a2) {
    var x2 = a2[0], y2 = a2[1];
    return x2 * x2 + y2 * y2;
  }
  function negate2(out, a2) {
    out[0] = -a2[0];
    out[1] = -a2[1];
    return out;
  }
  function inverse2(out, a2) {
    out[0] = 1 / a2[0];
    out[1] = 1 / a2[1];
    return out;
  }
  function normalize5(out, a2) {
    var x2 = a2[0], y2 = a2[1];
    var len5 = x2 * x2 + y2 * y2;
    if (len5 > 0) {
      len5 = 1 / Math.sqrt(len5);
    }
    out[0] = a2[0] * len5;
    out[1] = a2[1] * len5;
    return out;
  }
  function dot5(a2, b2) {
    return a2[0] * b2[0] + a2[1] * b2[1];
  }
  function cross2(out, a2, b2) {
    var z = a2[0] * b2[1] - a2[1] * b2[0];
    out[0] = out[1] = 0;
    out[2] = z;
    return out;
  }
  function lerp5(out, a2, b2, t2) {
    var ax = a2[0], ay = a2[1];
    out[0] = ax + t2 * (b2[0] - ax);
    out[1] = ay + t2 * (b2[1] - ay);
    return out;
  }
  function random3(out, scale7) {
    scale7 = scale7 === void 0 ? 1 : scale7;
    var r2 = RANDOM() * 2 * Math.PI;
    out[0] = Math.cos(r2) * scale7;
    out[1] = Math.sin(r2) * scale7;
    return out;
  }
  function transformMat2(out, a2, m2) {
    var x2 = a2[0], y2 = a2[1];
    out[0] = m2[0] * x2 + m2[2] * y2;
    out[1] = m2[1] * x2 + m2[3] * y2;
    return out;
  }
  function transformMat2d(out, a2, m2) {
    var x2 = a2[0], y2 = a2[1];
    out[0] = m2[0] * x2 + m2[2] * y2 + m2[4];
    out[1] = m2[1] * x2 + m2[3] * y2 + m2[5];
    return out;
  }
  function transformMat32(out, a2, m2) {
    var x2 = a2[0], y2 = a2[1];
    out[0] = m2[0] * x2 + m2[3] * y2 + m2[6];
    out[1] = m2[1] * x2 + m2[4] * y2 + m2[7];
    return out;
  }
  function transformMat42(out, a2, m2) {
    var x2 = a2[0];
    var y2 = a2[1];
    out[0] = m2[0] * x2 + m2[4] * y2 + m2[12];
    out[1] = m2[1] * x2 + m2[5] * y2 + m2[13];
    return out;
  }
  function rotate2(out, a2, b2, rad) {
    var p0 = a2[0] - b2[0], p1 = a2[1] - b2[1], sinC = Math.sin(rad), cosC = Math.cos(rad);
    out[0] = p0 * cosC - p1 * sinC + b2[0];
    out[1] = p0 * sinC + p1 * cosC + b2[1];
    return out;
  }
  function angle2(a2, b2) {
    var ax = a2[0], ay = a2[1], bx = b2[0], by = b2[1];
    return Math.abs(Math.atan2(ay * bx - ax * by, ax * bx + ay * by));
  }
  function signedAngle(a2, b2) {
    var ax = a2[0], ay = a2[1], bx = b2[0], by = b2[1];
    return Math.atan2(ax * by - ay * bx, ax * bx + ay * by);
  }
  function zero2(out) {
    out[0] = 0;
    out[1] = 0;
    return out;
  }
  function str5(a2) {
    return "vec2(" + a2[0] + ", " + a2[1] + ")";
  }
  function exactEquals6(a2, b2) {
    return a2[0] === b2[0] && a2[1] === b2[1];
  }
  function equals5(a2, b2) {
    var a0 = a2[0], a1 = a2[1];
    var b0 = b2[0], b1 = b2[1];
    return Math.abs(a0 - b0) <= EPSILON * Math.max(1, Math.abs(a0), Math.abs(b0)) && Math.abs(a1 - b1) <= EPSILON * Math.max(1, Math.abs(a1), Math.abs(b1));
  }
  var len4 = length5;
  var sub3 = subtract3;
  var mul5 = multiply5;
  var div2 = divide2;
  var dist2 = distance2;
  var sqrDist2 = squaredDistance2;
  var sqrLen4 = squaredLength5;
  var forEach3 = function() {
    var vec = create7();
    return function(a2, stride, offset2, count, fn, arg) {
      var i2, l2;
      if (!stride) {
        stride = 2;
      }
      if (!offset2) {
        offset2 = 0;
      }
      if (count) {
        l2 = Math.min(count * stride + offset2, a2.length);
      } else {
        l2 = a2.length;
      }
      for (i2 = offset2; i2 < l2; i2 += stride) {
        vec[0] = a2[i2];
        vec[1] = a2[i2 + 1];
        fn(vec, vec, arg);
        a2[i2] = vec[0];
        a2[i2 + 1] = vec[1];
      }
      return a2;
    };
  }();

  // node_modules/@sorskoot/wonderland-components/dist/components/snap-rotate.js
  var __decorate3 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var SnapRotate = class extends Component3 {
    player;
    degrees;
    input = null;
    snapped = false;
    start() {
      this.input = this.object.getComponent(InputComponent);
      this.snapped = false;
    }
    update(dt) {
      if (!this.input || !this.input.xrInputSource || !this.input.xrInputSource.gamepad || !this.input.xrInputSource.gamepad.axes) {
        return;
      }
      const currentAxis = this.input.xrInputSource.gamepad.axes[2];
      if (currentAxis > -0.2 && currentAxis < 0.2) {
        this.snapped = false;
        return;
      }
      if (Math.abs(currentAxis) < 0.8) {
        return;
      }
      let lastHeadPos = vec3_exports.fromValues(0, 0, 0);
      this.player.getPositionWorld(lastHeadPos);
      if (currentAxis < -0.8 && !this.snapped) {
        this.player.rotateAxisAngleDegLocal([0, 1, 0], this.degrees);
        this.snapped = true;
      }
      if (currentAxis > 0.8 && !this.snapped) {
        this.player.rotateAxisAngleDegLocal([0, 1, 0], -this.degrees);
        this.snapped = true;
      }
      let currentHeadPos = vec3_exports.fromValues(0, 0, 0);
      this.player.getPositionWorld(currentHeadPos);
      let newPos = vec3_exports.fromValues(0, 0, 0);
      vec3_exports.sub(newPos, lastHeadPos, currentHeadPos);
      this.player.translateLocal(newPos);
    }
  };
  __publicField(SnapRotate, "TypeName", "snap-rotate");
  __decorate3([
    property.object()
  ], SnapRotate.prototype, "player", void 0);
  __decorate3([
    property.int(30)
  ], SnapRotate.prototype, "degrees", void 0);

  // node_modules/@sorskoot/wonderland-components/dist/components/snow-particles.js
  var __decorate4 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var _objects, _velocities, _speeds, _direction;
  var SnowParticles = class extends Component3 {
    constructor() {
      super(...arguments);
      __publicField(this, "mesh");
      __publicField(this, "material");
      __publicField(this, "delay");
      __publicField(this, "maxParticles");
      __publicField(this, "initialSpeed");
      __publicField(this, "particleScale");
      __publicField(this, "size");
      __publicField(this, "time", 0);
      __publicField(this, "count", 0);
      /**
       * @type {Object3D[]}
       */
      __privateAdd(this, _objects, []);
      /**
      * @type {number[][]}
      */
      __privateAdd(this, _velocities, []);
      __privateAdd(this, _speeds, []);
      __privateAdd(this, _direction, [0, 0, 0]);
    }
    start() {
      __privateSet(this, _objects, this.engine.scene.addObjects(this.maxParticles, null, this.maxParticles));
      for (let i2 = 0; i2 < this.maxParticles; ++i2) {
        __privateGet(this, _velocities).push([Math.random() / 4 - 0.125, -Math.random() - 0.2, Math.random() / 4 - 0.125]);
        let obj = __privateGet(this, _objects)[i2];
        obj.name = "particle" + this.count.toString();
        let mesh = obj.addComponent(MeshComponent);
        mesh.mesh = this.mesh;
        mesh.material = this.material;
        obj.scaleLocal([0, 0, 0]);
      }
      for (let i2 = 0; i2 < this.maxParticles; ++i2) {
        this.spawn();
      }
    }
    update(dt) {
      let origin = vec3_exports.fromValues(0, 0, 0);
      let distance3 = vec3_exports.fromValues(0, 0, 0);
      for (let i2 = 0; i2 < Math.min(this.count, __privateGet(this, _objects).length); ++i2) {
        quat2_exports.getTranslation(origin, __privateGet(this, _objects)[i2].getTransformWorld());
        const vel = __privateGet(this, _velocities)[i2];
        if (origin[0] + vel[0] * dt > 8)
          origin[0] -= 16;
        else if (origin[0] + vel[0] * dt <= -8)
          origin[0] += 16;
        if (origin[2] + vel[2] * dt > 8)
          origin[2] -= 16;
        else if (origin[2] + vel[2] * dt <= -8)
          origin[2] += 16;
        if (origin[1] + vel[1] * dt <= 0) {
          origin[1] = 5;
          __privateGet(this, _objects)[i2].setPositionWorld(origin);
        }
      }
      for (let i2 = 0; i2 < Math.min(this.count, __privateGet(this, _objects).length); ++i2) {
        vec3_exports.scale(distance3, __privateGet(this, _velocities)[i2], dt);
        __privateGet(this, _objects)[i2].translateWorld(distance3);
      }
    }
    /** Spawn a particle */
    spawn() {
      let index = this.count % this.maxParticles;
      let obj = __privateGet(this, _objects)[index];
      obj.resetTransform();
      obj.scaleLocal([this.particleScale, this.particleScale, this.particleScale]);
      obj.getComponent(MeshComponent).active = true;
      obj.translateWorld([Math.random() * this.size - this.size / 2, Math.random() * 5, Math.random() * this.size - this.size / 2]);
      this.count += 1;
    }
  };
  _objects = new WeakMap();
  _velocities = new WeakMap();
  _speeds = new WeakMap();
  _direction = new WeakMap();
  __publicField(SnowParticles, "TypeName", "snow-particles");
  __decorate4([
    property.mesh()
  ], SnowParticles.prototype, "mesh", void 0);
  __decorate4([
    property.material()
  ], SnowParticles.prototype, "material", void 0);
  __decorate4([
    property.float(0.1)
  ], SnowParticles.prototype, "delay", void 0);
  __decorate4([
    property.int(1500)
  ], SnowParticles.prototype, "maxParticles", void 0);
  __decorate4([
    property.float(15)
  ], SnowParticles.prototype, "initialSpeed", void 0);
  __decorate4([
    property.float(0.01)
  ], SnowParticles.prototype, "particleScale", void 0);
  __decorate4([
    property.int(16)
  ], SnowParticles.prototype, "size", void 0);

  // node_modules/@sorskoot/wonderland-components/dist/components/tags.js
  var __decorate5 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var _Tags = class extends Component3 {
    /**
     * A space-separated list of tags.
     *
     * Note: Do not change the tags at runtime.
     * If you need to change it, use the Tags.setTag method.
     */
    tags;
    start() {
      this._addToTagMap();
    }
    onDestroy() {
      this._removeFromTagMap();
    }
    /**
     * Checks if the current object has a specific tag.
     * @param tag - The tag to test.
     * @returns `true` if the object has the specified tag, otherwise `false`.
     */
    hasTag(tag) {
      const tags = this._getAll();
      return tags.includes(tag);
    }
    /**
     * Returns all objects with the given tag.
     * @param tag - The tag to search for.
     * @returns An array of objects with the given tag.
     */
    static getObjectsWithTag(tag) {
      return _Tags._tagMap.get(tag)?.map((entry) => entry.object) ?? [];
    }
    /**
     * Retrieves all tags associated with a given object.
     * @param object - The object to retrieve tags from.
     * @returns An array of tags associated with the object.
     */
    static getTags(object) {
      const tags = object.getComponent(_Tags);
      if (tags) {
        return tags._getAll();
      }
      return [];
    }
    /**
     * Checks if a given object has a specific tag.
     * @param object - The object to check.
     * @param tag - The tag to test.
     * @returns `true` if the object has the specified tag, otherwise `false`.
     */
    static hasTag(object, tag) {
      const tags = object.getComponent(_Tags);
      if (tags) {
        return tags.hasTag(tag);
      }
      return false;
    }
    /**
     * Retrieves the first tag for a given object.
     * @param object - The object to retrieve the first tag from.
     * @returns The first tag of the object, or an empty string if no tags are found.
     */
    static getFirst(object) {
      const tags = object.getComponent(_Tags);
      if (tags) {
        return tags._getAll()[0];
      }
      return "";
    }
    /**
     * Sets the tag on an object, overwriting any existing tags.
     * If the object does not have a Tags component, one will be added.
     * @param object - The object to set the tag on.
     * @param tag - The tag to set.
     */
    static setTag(object, tag) {
      let tags = object.getComponent(_Tags);
      if (!tags) {
        tags = object.addComponent(_Tags, {
          tags: tag
        });
        return;
      }
      tags._updateTags(tag);
    }
    /**
     * Retrieves all tags of the current object.
     * @returns An array of tags.
     * @private
     */
    _getAll() {
      return this.tags.split(/\W+/g).filter(Boolean);
    }
    /**
     * Adds the current object to the tag map.
     * @private
     */
    _addToTagMap() {
      const tags = this._getAll();
      tags.forEach((tag) => {
        if (!_Tags._tagMap.has(tag)) {
          _Tags._tagMap.set(tag, []);
        }
        _Tags._tagMap.get(tag).push(this);
      });
    }
    /**
     * Removes the current object from the tag map.
     * @private
     */
    _removeFromTagMap() {
      const tags = this._getAll();
      tags.forEach((tag) => {
        const list = _Tags._tagMap.get(tag);
        if (list) {
          const index = list.indexOf(this);
          if (index > -1) {
            list.splice(index, 1);
          }
          if (list.length === 0) {
            _Tags._tagMap.delete(tag);
          }
        }
      });
    }
    /**
     * Updates the tags of the current object and modifies the tag map.
     * @param newTags - The new tags to set.
     * @private
     */
    _updateTags(newTags) {
      this._removeFromTagMap();
      this.tags = newTags;
      this._addToTagMap();
    }
  };
  var Tags = _Tags;
  __publicField(Tags, "TypeName", "tags");
  __publicField(Tags, "_tagMap", /* @__PURE__ */ new Map());
  __decorate5([
    property.string()
  ], Tags.prototype, "tags", void 0);

  // node_modules/@sorskoot/wonderland-components/dist/utils/wlUtils.js
  function cloneObject(engine, object, cache) {
    if (!object || !object.parent) {
      console.log("can't clone undefined object");
      return;
    }
    return object.clone(object.parent);
  }
  function findChild(object, childName) {
    return object.children.filter((o2) => o2.name == childName)[0];
  }
  function replaceAt(string, index, replacement) {
    return string.slice(0, index) + replacement + string.slice(index + replacement.length);
  }
  function findComponentInParents(typeOrClass, object) {
    const component = object.getComponent(typeOrClass);
    if (component) {
      return component;
    }
    if (object.parent == null) {
      return null;
    }
    return findComponentInParents(typeOrClass, object.parent);
  }
  function getComponentsOfType(object, type) {
    return object.getComponents().filter((c2) => c2 instanceof type);
  }
  function getComponentOfType(object, type) {
    return getComponentsOfType(object, type)[0];
  }
  function getComponentsOfTypeRecursive(object, type) {
    const result = [];
    const components = object.getComponents().filter((c2) => c2 instanceof type);
    result.push(...components);
    for (const child of object.children) {
      result.push(...getComponentsOfTypeRecursive(child, type));
    }
    return result;
  }
  function setActive(object, active) {
    object.active = active;
    object.getComponents().forEach((c2) => c2.active = active);
    object.children.forEach((c2) => setActive(c2, active));
  }
  function destroyWithDelay(object, delay) {
    setTimeout(() => {
      if (object) {
        if (object.isDestroyed) {
          return;
        }
        object.destroy();
      }
    }, delay);
  }
  function hasComponent(object, type) {
    if (object instanceof Component3) {
      object = object.object;
    }
    return object.getComponents().some((c2) => c2 instanceof type);
  }
  function sendMessage(object, methodName, value, requireReceiver = true) {
    let isCalled = false;
    const components = object.getComponents(Component3);
    for (const component of components) {
      if (component.active) {
        const method = component[methodName];
        if (method && typeof method === "function") {
          method.call(component, value);
          isCalled = true;
        }
      }
    }
    if (requireReceiver && !isCalled) {
      console.warn(`No receiver found for message '${methodName}' on object '${object.name}'`);
    }
  }
  var wlUtils = {
    cloneObject,
    findChild,
    replaceAt,
    findComponentInParents,
    setActive,
    getComponentOfType,
    getComponentsOfType,
    getComponentsOfTypeRecursive,
    destroyWithDelay,
    hasComponent,
    sendMessage
  };

  // node_modules/@sorskoot/wonderland-components/dist/components/fade-to-black.js
  var __decorate6 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var TransitionType;
  (function(TransitionType2) {
    TransitionType2[TransitionType2["FadeToBlack"] = 0] = "FadeToBlack";
    TransitionType2[TransitionType2["FadeFromBlack"] = 1] = "FadeFromBlack";
    TransitionType2[TransitionType2["None"] = 2] = "None";
  })(TransitionType || (TransitionType = {}));
  var FadeCancelledError = class extends Error {
    constructor(message = "fade-to-black: fade was cancelled") {
      super(message);
      this.name = "FadeCancelledError";
    }
  };
  var FadeToBlack = class extends Component3 {
    /**
     * The object that will be faded
     */
    fadeObject;
    /**
     * Time in seconds for the fade transition
     */
    fadeTransitionTime = 0.5;
    /**
     * Color to fade to/from [r, g, b, a]
     */
    fadeColor = [0, 0, 0, 1];
    /** Current transition state */
    _transitionInProgress = TransitionType.None;
    /** Material used for fading */
    _fadeMaterial;
    /** Current alpha value */
    _alphaValue = 1;
    /** The fade callers are currently awaiting, if any */
    _pending = null;
    /**
     * Initialize the component
     */
    init() {
      wlUtils.setActive(this.object, false);
      this.object.resetPosition();
    }
    /**
     * Validate required properties and setup component
     */
    start() {
      if (!this.fadeObject) {
        throw new Error("fade-to-black: fadeObject is required");
      }
      if (this.fadeTransitionTime <= 0) {
        throw new Error("fade-to-black: fadeTransitionTime must be greater than 0");
      }
      const meshComponent = this.fadeObject.getComponent(MeshComponent);
      if (!meshComponent) {
        throw new Error("fade-to-black: fadeObject must have a MeshComponent");
      }
      this._fadeMaterial = meshComponent.material;
      if (!this._fadeMaterial) {
        throw new Error("fade-to-black: fadeObject must have a FlatOpaque material");
      }
    }
    /**
     * Begin fade to black transition
     * @returns Promise that resolves when fade is complete
     */
    fadeToBlack() {
      return this._startTransition(TransitionType.FadeToBlack, 0);
    }
    /**
     * Begin fade from black transition
     * @returns Promise that resolves when fade is complete
     */
    fadeFromBlack() {
      return this._startTransition(TransitionType.FadeFromBlack, 1);
    }
    /**
     * Start a transition with the specified type and initial alpha
     * @param type Type of transition to start
     * @param initialAlpha Alpha to start from when no fade is running
     * @returns Promise that resolves when transition is complete
     */
    _startTransition(type, initialAlpha) {
      if (this._transitionInProgress === type && this._pending) {
        return this._pending.promise;
      }
      if (this._transitionInProgress === TransitionType.None) {
        this._alphaValue = initialAlpha;
      } else {
        this._settle(new FadeCancelledError("fade-to-black: fade was reversed"));
      }
      this._transitionInProgress = type;
      this._setObjectsActive();
      this._updateMaterialColor();
      let resolve;
      let reject;
      const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
      });
      this._pending = { promise, resolve, reject };
      return promise;
    }
    /**
     * Settle the pending fade: resolve it, or reject it with the given error.
     */
    _settle(error) {
      const pending = this._pending;
      this._pending = null;
      if (!pending) {
        return;
      }
      if (error) {
        pending.reject(error);
      } else {
        pending.resolve();
      }
    }
    /**
     * Set objects active based on current transition state
     */
    _setObjectsActive() {
      wlUtils.setActive(this.object, true);
      if (this._transitionInProgress === TransitionType.FadeToBlack || this._transitionInProgress === TransitionType.FadeFromBlack) {
        wlUtils.setActive(this.fadeObject, true);
      }
    }
    /**
     * Update the component each frame
     * @param dt Delta time since last frame
     */
    update(dt) {
      if (this._transitionInProgress === TransitionType.None) {
        return;
      }
      let finished = false;
      if (this._transitionInProgress === TransitionType.FadeToBlack) {
        this._alphaValue += dt / this.fadeTransitionTime;
        if (this._alphaValue >= 1) {
          this._alphaValue = 1;
          finished = true;
        }
      } else {
        this._alphaValue -= dt / this.fadeTransitionTime;
        if (this._alphaValue <= 0) {
          this._alphaValue = 0;
          finished = true;
        }
      }
      this._updateMaterialColor();
      if (finished) {
        if (this._transitionInProgress === TransitionType.FadeFromBlack) {
          wlUtils.setActive(this.object, false);
        }
        this._transitionInProgress = TransitionType.None;
        this._settle();
      }
    }
    /**
     * Reject a pending fade so callers awaiting it are not left hanging.
     */
    onDestroy() {
      this._transitionInProgress = TransitionType.None;
      this._settle(new FadeCancelledError("fade-to-black: component was destroyed"));
    }
    /**
     * Updates the material color with the current alpha value
     */
    _updateMaterialColor() {
      this._fadeMaterial.setColor([
        this.fadeColor[0],
        this.fadeColor[1],
        this.fadeColor[2],
        this._alphaValue
      ]);
    }
  };
  /** Component registration name in Wonderland Engine */
  __publicField(FadeToBlack, "TypeName", "fade-to-black");
  __decorate6([
    property.object({ required: true })
  ], FadeToBlack.prototype, "fadeObject", void 0);
  __decorate6([
    property.float(0.5)
  ], FadeToBlack.prototype, "fadeTransitionTime", void 0);
  __decorate6([
    property.color(0, 0, 0, 1)
  ], FadeToBlack.prototype, "fadeColor", void 0);

  // node_modules/@sorskoot/wonderland-components/dist/components/teleport-controller.js
  var __decorate7 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var _TeleportController = class extends Component3 {
    static get instance() {
      return _TeleportController._instance;
    }
    init() {
      if (_TeleportController._instance) {
        console.error("There can only be one instance of Teleport Component");
      }
      _TeleportController._instance = this;
    }
    /**
     * Left eye for use in VR
     */
    eyeLeft;
    /**
     * Right eye for use in VR
     */
    eyeRight;
    /**
     * Non-vr camera for use outside of VR
     */
    nonVrCamera;
    /**
     * Root of the player, the object that will be positioned on teleportation.
     * In a default project setup this is 'Player'.
     */
    playerRoot;
    _tempVec = new Float32Array(3);
    _tempVec0 = new Float32Array(3);
    start() {
      if (!this.eyeLeft || !this.eyeRight || !this.nonVrCamera || !this.playerRoot) {
        throw new Error("teleport-controller: All properties must be properly assigned before using the component.");
      }
    }
    /**
     * Moves the player to a new position.
     * @param newPosition - The new position to teleport the player to.
     */
    moveToPosition(newPosition) {
      this._teleportPlayer(newPosition);
    }
    _teleportPlayer(newPosition) {
      const p2 = this._tempVec;
      const p1 = this._tempVec0;
      this.eyeLeft.getPositionWorld(p2);
      this.eyeRight.getPositionWorld(p1);
      vec3_exports.add(p2, p2, p1);
      vec3_exports.scale(p2, p2, 0.5);
      this.playerRoot.getPositionWorld(p1);
      vec3_exports.sub(p2, p1, p2);
      p2[0] += newPosition[0];
      p2[1] = newPosition[1];
      p2[2] += newPosition[2];
      this.playerRoot.setPositionWorld(p2);
    }
    _rotatePlayer(rotationToAdd) {
      this.playerRoot.resetRotation();
      this.playerRoot.rotateAxisAngleDegObject([0, 1, 0], rotationToAdd);
    }
  };
  var TeleportController = _TeleportController;
  __publicField(TeleportController, "TypeName", "teleport-controller");
  __publicField(TeleportController, "_instance");
  __decorate7([
    property.object()
  ], TeleportController.prototype, "eyeLeft", void 0);
  __decorate7([
    property.object()
  ], TeleportController.prototype, "eyeRight", void 0);
  __decorate7([
    property.object()
  ], TeleportController.prototype, "nonVrCamera", void 0);
  __decorate7([
    property.object()
  ], TeleportController.prototype, "playerRoot", void 0);

  // node_modules/@sorskoot/wonderland-components/dist/components/die-after-time.js
  var __decorate8 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var DieAfterTime = class extends Component3 {
    lifeTime = 1;
    _time = 0;
    init() {
      this.active = false;
    }
    start() {
    }
    update(dt) {
      this._time += dt;
      if (!this.object.isDestroyed && this._time > this.lifeTime) {
        this.object.destroy();
      }
    }
  };
  __publicField(DieAfterTime, "TypeName", "die-after-time");
  __decorate8([
    property.float(1)
  ], DieAfterTime.prototype, "lifeTime", void 0);

  // node_modules/@sorskoot/wonderland-components/dist/components/self-destruct.js
  var __decorate9 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var SelfDestruct = class extends Component3 {
    /**
     * Time in seconds after which the object will be destroyed
     */
    lifeTime = 1;
    /** Tracks elapsed time since component activation */
    _time = 0;
    /**
     * Validates component properties on start
     */
    start() {
      if (this.lifeTime <= 0) {
        throw new Error("self-destruct: lifeTime must be greater than 0");
      }
    }
    /**
     * Updates elapsed time and destroys object when lifetime is reached
     * @param dt Delta time in seconds
     */
    update(dt) {
      this._time += dt;
      if (!this.object.isDestroyed && this._time > this.lifeTime) {
        this.object.destroy();
      }
    }
  };
  __publicField(SelfDestruct, "TypeName", "self-destruct");
  __decorate9([
    property.float(1)
  ], SelfDestruct.prototype, "lifeTime", void 0);

  // node_modules/@sorskoot/wonderland-components/dist/components/start-stop-animation-on-activate.js
  var StartStopAnimationOnActivate = class extends Component3 {
    onActivate() {
      const animationC = this.object.getComponent(AnimationComponent);
      if (animationC) {
        animationC.play();
      }
    }
    onDeactivate() {
      const animationC = this.object.getComponent(AnimationComponent);
      if (animationC) {
        animationC.stop();
      }
    }
  };
  __publicField(StartStopAnimationOnActivate, "TypeName", "start-stop-animation-on-activate");

  // node_modules/@sorskoot/wonderland-components/dist/components/abstract/prefab-base.js
  var PrefabsBase = class extends Component3 {
    /**
     * Reference to the root object containing all prefabs
     */
    _prefabs;
    /**
     * Gets the root object containing all prefabs
     */
    get prefabs() {
      return this._prefabs;
    }
    /**
     * Event emitter that notifies when prefabs are loaded
     */
    onPrefabsLoaded = new RetainEmitter();
    _isLoaded = false;
    /**
     * Gets whether the prefabs have been loaded
     */
    get isLoaded() {
      return this._isLoaded;
    }
    /**
     * Loads the prefabs bin file and initializes the prefabs
     */
    async start() {
      const prefabData = await this.engine.loadPrefab(this.PrefabBinName());
      const result = this.engine.scene.instantiate(prefabData);
      this._prefabs = result.root;
      this._prefabs.parent = this.object;
      wlUtils.setActive(this._prefabs, false);
      this._isLoaded = true;
      setTimeout(() => this.onPrefabsLoaded.notify(this._prefabs), 0);
    }
    /**
     * Spawns an object with the given name
     * @param name Name of the prefab to spawn
     * @param parent Optional parent object of the spawned object
     * @param startActive Optional boolean to set the active state of the spawned object; default is true
     * @returns The spawned object or null if spawn failed
     */
    spawn(name, parent = null, startActive = true) {
      if (!this._prefabs) {
        console.warn(`Spawning Failed. Prefabs not loaded`);
        return null;
      }
      const prefab = this._prefabs.findByName(name)[0];
      if (!prefab) {
        console.warn(`Spawning Failed. Prefab with name ${name} not found`);
        return null;
      }
      const clonedPrefab = prefab.clone(parent);
      if (startActive) {
        wlUtils.setActive(clonedPrefab, true);
      }
      clonedPrefab.resetPositionRotation();
      return clonedPrefab;
    }
  };
  __publicField(PrefabsBase, "TypeName", "prefabs-base");

  // node_modules/@sorskoot/wonderland-components/dist/utils/lerp.js
  var Easing = {
    /**
     * Linear easing function.
     * @param t A value between 0 and 1 representing the progress of the animation.
     * @returns The same value as `t`, providing a linear progression.
     */
    Linear: (t2) => t2,
    /**
     * Quadratic ease-in function.
     * @param t A value between 0 and 1 representing the progress of the animation.
     * @returns A value representing an accelerated (quadratic) progression from 0 to 1.
     */
    InQuad: (t2) => t2 * t2,
    /**
     * Quadratic ease-out function.
     * @param t A value between 0 and 1 representing the progress of the animation.
     * @returns A value representing a decelerated (quadratic) progression from 0 to 1.
     */
    OutQuad: (t2) => 1 - (1 - t2) * (1 - t2),
    /**
     * Quadratic ease-in-out function.
     * @param t A value between 0 and 1 representing the progress of the animation.
     * @returns A value that accelerates in, then decelerates out, providing a smooth transition between motion states.
     */
    InOutQuad: (t2) => t2 < 0.5 ? 2 * t2 * t2 : 1 - Math.pow(-2 * t2 + 2, 2) / 2,
    /**
     * Cubic ease-in function.
     * @param t A value between 0 and 1 representing the progress of the animation.
     * @returns A value representing an accelerated (cubic) progression from 0 to 1.
     */
    InCubic: (t2) => Math.pow(t2, 3),
    /**
     * Cubic ease-out function.
     * @param t A value between 0 and 1 representing the progress of the animation.
     * @returns A value representing an decelerated (cubic) progression from 0 to 1.
     */
    OutCubic: (t2) => Math.pow(t2 - 1, 3) + 1,
    /**
     * Cubic ease-in-out function.
     * @param t A value between 0 and 1 representing the progress of the animation.
     * @returns A value that accelerates in, then decelerates out, providing a smooth transition between motion states.
     */
    InOutCubic: (t2) => {
      if (t2 < 0.5) {
        return Math.pow(2 * t2, 3) / 2;
      } else {
        return (Math.pow(2 * t2 - 2, 3) + 2) / 2;
      }
    },
    /**
     * Hermite easing function.
     * @param t A value between 0 and 1 representing the progress of the animation.
     * @returns A value that is a smooth, S-shaped curve that smoothly interpolates between 0 and 1.
     */
    Hermite: (t2) => t2 * t2 * (3 - 2 * t2),
    /**
     * Custom bezier curve type function.
     * @param t A value between 0 and 1 representing the progress of the animation.
     * @returns A value that starts fast, then slows down, then speeds up again.
     */
    BumpEasing: (t2) => {
      return t2 < 0.5 ? 4 * t2 * t2 * t2 : 1 - Math.pow(-2 * t2 + 2, 3) / 2;
    }
  };
  function lerp6(start, end, t2, easing = Easing.Linear) {
    if (typeof easing === "function") {
      easing = getEasingFunction(easing);
    }
    return start * (1 - easing(t2)) + end * easing(t2);
  }
  function lerpVec3(out, start, end, t2, easing = Easing.Linear) {
    if (typeof easing === "function") {
      easing = getEasingFunction(easing);
    }
    for (let i2 = 0; i2 < 3; i2++) {
      out[i2] = start[i2] * (1 - easing(t2)) + end[i2] * easing(t2);
    }
    return out;
  }
  function lerpArr(out, start, end, t2, easing = Easing.Linear) {
    if (typeof easing === "function") {
      easing = getEasingFunction(easing);
    }
    for (let i2 = 0; i2 < start.length; i2++) {
      out[i2] = start[i2] * (1 - easing(t2)) + end[i2] * easing(t2);
    }
    return out;
  }
  function getEasingFunction(type) {
    return typeof type === "function" ? type : Easing.Linear;
  }

  // node_modules/@sorskoot/wonderland-components/dist/components/simple-animations/simple-animation-base.js
  var __decorate10 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var SimpleAnimationLerpType;
  (function(SimpleAnimationLerpType2) {
    SimpleAnimationLerpType2[SimpleAnimationLerpType2["Linear"] = 0] = "Linear";
    SimpleAnimationLerpType2[SimpleAnimationLerpType2["EaseIn"] = 1] = "EaseIn";
    SimpleAnimationLerpType2[SimpleAnimationLerpType2["EaseOut"] = 2] = "EaseOut";
    SimpleAnimationLerpType2[SimpleAnimationLerpType2["EaseInOut"] = 3] = "EaseInOut";
  })(SimpleAnimationLerpType || (SimpleAnimationLerpType = {}));
  var SimpleAnimationStyle;
  (function(SimpleAnimationStyle2) {
    SimpleAnimationStyle2[SimpleAnimationStyle2["Once"] = 0] = "Once";
    SimpleAnimationStyle2[SimpleAnimationStyle2["Loop"] = 1] = "Loop";
    SimpleAnimationStyle2[SimpleAnimationStyle2["PingPong"] = 2] = "PingPong";
  })(SimpleAnimationStyle || (SimpleAnimationStyle = {}));
  var SimpleAnimationBase = class extends Component3 {
    /**
     * Duration of the animation in seconds
     */
    duration = 1;
    /**
     * The easing method to use for the animation
     */
    method;
    /**
     * The animation style (once, loop, ping-pong)
     */
    style;
    /**
     * Delay in seconds before the animation starts
     */
    startDelay = 0;
    /**
     * Whether the animation should start automatically when the component activates
     */
    autoStart = true;
    /**
     * Time elapsed since the animation started
     * @private
     */
    _elapsedTime = 0;
    /**
     * Current normalized lerp value (0-1)
     * @private
     */
    _lerpValue = 0;
    /**
     * Whether the animation is currently active
     * @private
     */
    _isLerping = false;
    /**
     * Direction of the animation (1 = forward, -1 = backward)
     * @private
     */
    _direction = 1;
    /**
     * Whether the animation is currently delayed
     * @private
     */
    _isDelayed = false;
    /**
     * Current delay time counter
     * @private
     */
    _delayTimer = 0;
    /**
     * Optional callback function that will be called when the animation completes
     * @private
     */
    _onComplete;
    /**
     * Called when the component is started.
     * Initializes and activates the animation if autoStart is true.
     */
    start() {
      if (this.autoStart) {
        this.startLerp();
      }
    }
    /**
     * Called when the component is activated
     */
    onActivate() {
    }
    /**
     * Called when the component is deactivated
     */
    onDeactivate() {
    }
    /**
     * Update method called every frame.
     * Handles the animation timing and calls onLerpUpdate with the current lerp value.
     *
     * Time is carried across boundaries: time left over after the start delay, a loop
     * or a ping-pong turn counts toward the next segment. When a `Once` animation
     * completes, the final pose is applied before the completion callback runs.
     *
     * @param deltaTime - Time in seconds since the last frame
     */
    update(deltaTime) {
      if (!this._isLerping) {
        return;
      }
      if (this._isDelayed) {
        this._delayTimer += deltaTime;
        if (this._delayTimer < this.startDelay) {
          return;
        }
        deltaTime = this._delayTimer - this.startDelay;
        this._isDelayed = false;
      }
      const duration = this.duration;
      let completed = false;
      switch (this.style) {
        case SimpleAnimationStyle.Loop:
          this._elapsedTime = (this._elapsedTime + deltaTime) % duration;
          this._lerpValue = this._elapsedTime / duration;
          break;
        case SimpleAnimationStyle.PingPong: {
          this._elapsedTime = (this._elapsedTime + deltaTime) % (2 * duration);
          const forward = this._elapsedTime <= duration;
          this._direction = forward ? 1 : -1;
          this._lerpValue = forward ? this._elapsedTime / duration : 2 - this._elapsedTime / duration;
          break;
        }
        default:
          this._elapsedTime = Math.min(this._elapsedTime + deltaTime, duration);
          this._lerpValue = this._elapsedTime / duration;
          completed = this._elapsedTime >= duration;
          break;
      }
      this.onLerpUpdate(this._ease(this._lerpValue));
      if (completed) {
        this._isLerping = false;
        this._notifyComplete();
      }
    }
    /**
     * Applies the configured easing method to a normalized value.
     * @private
     */
    _ease(value) {
      switch (this.method) {
        case SimpleAnimationLerpType.EaseIn:
          return lerp6(0, 1, value, Easing.InCubic);
        case SimpleAnimationLerpType.EaseOut:
          return lerp6(0, 1, value, Easing.OutCubic);
        case SimpleAnimationLerpType.EaseInOut:
          return lerp6(0, 1, value, Easing.InOutCubic);
        case SimpleAnimationLerpType.Linear:
        default:
          return lerp6(0, 1, value, Easing.Linear);
      }
    }
    /**
     * Start or restart the animation
     *
     * @param onComplete - Optional callback function that will be called when the animation
     * completes, after the final pose has been applied. It may restart the animation.
     * @returns Reference to this component for method chaining
     * @throws Error when `duration` is not greater than 0
     */
    startLerp(onComplete) {
      if (!(this.duration > 0)) {
        throw new Error(`${this.constructor.TypeName}: duration must be greater than 0`);
      }
      this._reset();
      this._isLerping = true;
      this._onComplete = onComplete;
      if (this.startDelay > 0) {
        this._isDelayed = true;
        this._delayTimer = 0;
      }
      return this;
    }
    /**
     * Stop the animation
     *
     * @returns Reference to this component for method chaining
     */
    stopLerp() {
      this._isLerping = false;
      return this;
    }
    /**
     * Reset the animation state
     * @private
     */
    _reset() {
      this._elapsedTime = 0;
      this._lerpValue = 0;
      this._direction = 1;
      this._isLerping = false;
      this._isDelayed = false;
      this._delayTimer = 0;
    }
    /**
     * Notify completion callback if one exists
     * @private
     */
    _notifyComplete() {
      const onComplete = this._onComplete;
      this._onComplete = void 0;
      onComplete?.();
    }
    /**
     * Override this method in derived classes to implement specific animation behavior
     *
     * @param lerpValue - Current animation value (0-1) with easing applied
     * @protected
     */
    onLerpUpdate(lerpValue) {
    }
  };
  __publicField(SimpleAnimationBase, "TypeName", "simple-animation-base");
  __decorate10([
    property.float(1)
  ], SimpleAnimationBase.prototype, "duration", void 0);
  __decorate10([
    property.enum(Object.keys(SimpleAnimationLerpType).filter((e2) => isNaN(Number(e2))))
  ], SimpleAnimationBase.prototype, "method", void 0);
  __decorate10([
    property.enum(Object.keys(SimpleAnimationStyle).filter((e2) => isNaN(Number(e2))))
  ], SimpleAnimationBase.prototype, "style", void 0);
  __decorate10([
    property.float(0)
  ], SimpleAnimationBase.prototype, "startDelay", void 0);
  __decorate10([
    property.bool(true)
  ], SimpleAnimationBase.prototype, "autoStart", void 0);

  // node_modules/@sorskoot/wonderland-components/dist/components/simple-animations/tween-position-animation.js
  var __decorate11 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var tempVec3 = vec3_exports.create();
  var TweenPositionAnimation = class extends SimpleAnimationBase {
    /**
     * Starting position offset relative to the object's initial position
     */
    from = [0, 0, 0];
    /**
     * Ending position offset relative to the object's initial position
     */
    to = [0, 0, 0];
    /**
     * The object's initial position when animation starts
     * @private
     */
    _startPosition = vec3_exports.create();
    /**
     * Initialize the component, capturing the object's initial position
     */
    start() {
      super.start();
      this.object.getPositionLocal(this._startPosition);
    }
    /**
     * Called by SimpleAnimationBase with the current animation progress value
     * Calculates and applies the interpolated position based on the animation progress
     *
     * @param value - Current animation value (0-1) with easing applied
     * @protected
     */
    onLerpUpdate(value) {
      for (let i2 = 0; i2 < 3; i2++) {
        tempVec3[i2] = this._startPosition[i2] + this.from[i2] * (1 - value) + this.to[i2] * value;
      }
      this.object.setPositionLocal(tempVec3);
    }
  };
  __publicField(TweenPositionAnimation, "TypeName", "tween-position-animation");
  __publicField(TweenPositionAnimation, "InheritProperties", true);
  __decorate11([
    property.vector3(0, 0, 0)
  ], TweenPositionAnimation.prototype, "from", void 0);
  __decorate11([
    property.vector3(0, 0, 0)
  ], TweenPositionAnimation.prototype, "to", void 0);

  // node_modules/@sorskoot/wonderland-components/dist/components/simple-animations/tween-scale-animation.js
  var __decorate12 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var tempVec32 = vec3_exports.create();
  var TweenScaleAnimation = class extends SimpleAnimationBase {
    /**
     * Starting scale factor relative to the object's initial scale
     */
    from = [1, 1, 1];
    /**
     * Ending scale factor relative to the object's initial scale
     */
    to = [1, 1, 1];
    /**
     * The object's initial scale when animation starts
     * @private
     */
    _startScale = vec3_exports.create();
    /**
     * Initialize the component, capturing the object's initial scale
     */
    start() {
      super.start();
      this.object.getScalingLocal(this._startScale);
    }
    /**
     * Called by SimpleAnimationBase with the current animation progress value
     * Calculates and applies the interpolated scale based on the animation progress
     *
     * @param value - Current animation value (0-1) with easing applied
     * @protected
     */
    onLerpUpdate(value) {
      for (let i2 = 0; i2 < 3; i2++) {
        tempVec32[i2] = this._startScale[i2] * ((1 - value) * this.from[i2] + value * this.to[i2]);
      }
      this.object.setScalingLocal(tempVec32);
    }
  };
  __publicField(TweenScaleAnimation, "TypeName", "tween-scale-animation");
  __publicField(TweenScaleAnimation, "InheritProperties", true);
  __decorate12([
    property.vector3(1, 1, 1)
  ], TweenScaleAnimation.prototype, "from", void 0);
  __decorate12([
    property.vector3(1, 1, 1)
  ], TweenScaleAnimation.prototype, "to", void 0);

  // node_modules/@sorskoot/wonderland-components/dist/components/simple-animations/tween-rotation-animation.js
  var __decorate13 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var tempQuat = quat_exports.create();
  var TweenRotationAnimation = class extends SimpleAnimationBase {
    /**
     * Starting rotation offset relative to the object's initial rotation
     */
    from = [0, 0, 0];
    /**
     * Ending rotation offset relative to the object's initial rotation
     */
    to = [0, 0, 0];
    /**
     * The object's initial rotation when animation starts
     * @private
     */
    _startRotation = quat_exports.create();
    /**
     * Initialize the component, capturing the object's initial rotation
     */
    start() {
      super.start();
      this.object.getRotationLocal(this._startRotation);
    }
    /**
     * Called by SimpleAnimationBase with the current animation progress value
     * Calculates and applies the interpolated rotation based on the animation progress
     *
     * @param value - Current animation value (0-1) with easing applied
     * @protected
     */
    onLerpUpdate(value) {
      quat_exports.fromEuler(tempQuat, this.from[0] + (this.to[0] - this.from[0]) * value, this.from[1] + (this.to[1] - this.from[1]) * value, this.from[2] + (this.to[2] - this.from[2]) * value);
      quat_exports.multiply(tempQuat, this._startRotation, tempQuat);
      this.object.setRotationLocal(tempQuat);
    }
  };
  __publicField(TweenRotationAnimation, "TypeName", "tween-rotation-animation");
  __publicField(TweenRotationAnimation, "InheritProperties", true);
  __decorate13([
    property.vector3(0, 0, 0)
  ], TweenRotationAnimation.prototype, "from", void 0);
  __decorate13([
    property.vector3(0, 0, 0)
  ], TweenRotationAnimation.prototype, "to", void 0);

  // node_modules/@sorskoot/wonderland-components/dist/components/input/InputManager.js
  var KeyEventType;
  (function(KeyEventType2) {
    KeyEventType2[KeyEventType2["Triggered"] = 0] = "Triggered";
    KeyEventType2[KeyEventType2["Pressed"] = 1] = "Pressed";
    KeyEventType2[KeyEventType2["Released"] = 2] = "Released";
    KeyEventType2[KeyEventType2["None"] = 3] = "None";
  })(KeyEventType || (KeyEventType = {}));
  var KeyType;
  (function(KeyType2) {
    KeyType2[KeyType2["Nothing"] = 0] = "Nothing";
    KeyType2[KeyType2["Button1"] = 1] = "Button1";
    KeyType2[KeyType2["Button2"] = 2] = "Button2";
    KeyType2[KeyType2["Left"] = 3] = "Left";
    KeyType2[KeyType2["Right"] = 4] = "Right";
    KeyType2[KeyType2["Up"] = 5] = "Up";
    KeyType2[KeyType2["Down"] = 6] = "Down";
    KeyType2[KeyType2["Pause"] = 7] = "Pause";
    KeyType2[KeyType2["Back"] = 8] = "Back";
    KeyType2[KeyType2["Menu1"] = 9] = "Menu1";
    KeyType2[KeyType2["Menu2"] = 10] = "Menu2";
    KeyType2[KeyType2["Menu3"] = 11] = "Menu3";
    KeyType2[KeyType2["Menu4"] = 12] = "Menu4";
    KeyType2[KeyType2["Menu5"] = 13] = "Menu5";
  })(KeyType || (KeyType = {}));
  var _InputManager = class {
    /**
     * Gets the singleton instance of InputManager
     */
    static get instance() {
      return _InputManager._instance ?? (_InputManager._instance = new _InputManager());
    }
    _lastTouch = {
      position: vec2_exports.create(),
      type: KeyEventType.None
    };
    _keyStatus = /* @__PURE__ */ new Map();
    /**
     * Private constructor to enforce singleton pattern
     */
    constructor() {
      this._reset();
    }
    /**
     * Checks if a key is currently pressed
     * @param keyType The type of key to check
     * @returns True if the key is pressed, false otherwise
     */
    static getKey(keyType) {
      return _InputManager.instance.getKeyStatus(keyType) === KeyEventType.Pressed;
    }
    /**
     * Records a touch event with position and type
     * @param position The position of the touch [x, y]
     * @param type The type of touch event
     */
    recordTouch(position, type) {
      vec2_exports.set(this._lastTouch.position, position[0], position[1]);
      this._lastTouch.type = type;
    }
    /**
     * Gets the position of a touch point
     * @param pointerIndex The index of the pointer to get position for
     * @returns The position as a vec2
     */
    getTouchPoint(pointerIndex) {
      return this._lastTouch.position;
    }
    /**
     * Checks if a touch is currently pressed
     * @param pointerIndex The index of the pointer to check
     * @returns True if the touch is pressed, false otherwise
     */
    getTouchPressed(pointerIndex) {
      return this._lastTouch.type === KeyEventType.Pressed;
    }
    /**
     * Checks if a touch was just triggered
     * @param pointerIndex The index of the pointer to check
     * @returns True if the touch was triggered, false otherwise
     */
    getTouchTriggered(pointerIndex) {
      return this._lastTouch.type === KeyEventType.Triggered;
    }
    /**
     * Checks if a touch was just released
     * @param pointerIndex The index of the pointer to check
     * @returns True if the touch was released, false otherwise
     */
    getTouchReleased(pointerIndex) {
      return this._lastTouch.type === KeyEventType.Released;
    }
    /**
     * Gets the current status of a key
     * @param action The key type to check
     * @returns The current event type for the key
     */
    getKeyStatus(action) {
      return this._keyStatus.get(action);
    }
    /**
     * Records the state of a key for the current frame. Recording `None` clears it, so a
     * released key stops reading as Released (ADR-0004).
     * @param key The key that was acted upon
     * @param event The type of event that occurred
     */
    recordKey(key, event) {
      this._keyStatus.set(key, event);
    }
    /**
     * Resets all key statuses to None
     */
    _reset() {
      for (let key in KeyType) {
        if (isNaN(Number(key))) {
          this._keyStatus.set(KeyType[key], KeyEventType.None);
        }
      }
    }
  };
  var InputManager = _InputManager;
  __publicField(InputManager, "_instance");

  // node_modules/@sorskoot/wonderland-components/dist/components/input/keyboard-controller.js
  var _KeyboardController = class extends Component3 {
    /**
     * Gets the singleton instance of KeyboardController
     * @throws Error if the instance hasn't been initialized yet
     */
    static get instance() {
      if (!_KeyboardController._instance) {
        throw new Error("KeyboardController: Instance not yet initialized. Make sure the component is active in your scene.");
      }
      return _KeyboardController._instance;
    }
    _inputManager;
    _upCodes = ["KeyW", "ArrowUp", "Numpad8"];
    _downCodes = ["KeyS", "ArrowDown", "Numpad2"];
    _leftCodes = ["KeyA", "ArrowLeft", "Numpad4"];
    _rightCodes = ["KeyD", "ArrowRight", "Numpad6"];
    _spaceCodes = ["Space"];
    _escapeCodes = ["Escape"];
    _keyboardMap = /* @__PURE__ */ new Map([
      [KeyType.Up, this._upCodes],
      [KeyType.Down, this._downCodes],
      [KeyType.Left, this._leftCodes],
      [KeyType.Right, this._rightCodes],
      [KeyType.Button1, this._spaceCodes],
      [KeyType.Back, this._escapeCodes]
    ]);
    /** Physical key codes currently held, per action */
    _heldCodes = /* @__PURE__ */ new Map();
    /** Actions that received a new key press since the last update */
    _pressedSinceUpdate = /* @__PURE__ */ new Set();
    /** The state last reported to the InputManager, per action */
    _reported = /* @__PURE__ */ new Map();
    /**
     * Initialize the component and setup the singleton instance
     */
    init() {
      if (_KeyboardController._instance) {
        throw new Error("KeyboardController: There can only be one instance of KeyboardController Component");
      }
      _KeyboardController._instance = this;
    }
    /**
     * Start the component and get reference to the InputManager
     * @throws Error if InputManager instance cannot be found
     */
    start() {
      try {
        this._inputManager = InputManager.instance;
      } catch (error) {
        throw new Error("KeyboardController: Failed to get InputManager instance. Make sure InputManager is active in your scene.");
      }
    }
    /**
     * Reports one state per action to the InputManager (see the class description).
     *
     * @param delta Time since last frame in seconds
     */
    update(delta) {
      for (const keyType of this._keyboardMap.keys()) {
        const held = (this._heldCodes.get(keyType)?.size ?? 0) > 0;
        const pressed = this._pressedSinceUpdate.has(keyType);
        const previous = this._reported.get(keyType) ?? KeyEventType.None;
        const wasDown = previous === KeyEventType.Triggered || previous === KeyEventType.Pressed;
        let next;
        if (wasDown) {
          next = held ? KeyEventType.Pressed : KeyEventType.Released;
        } else if (held || pressed) {
          next = KeyEventType.Triggered;
        } else {
          next = KeyEventType.None;
        }
        this._report(keyType, next);
      }
      this._pressedSinceUpdate.clear();
    }
    /**
     * Register event listeners when component is activated
     */
    onActivate() {
      window.addEventListener("keydown", this._onKeyDown);
      window.addEventListener("keyup", this._onKeyUp);
      window.addEventListener("blur", this._onBlur);
    }
    /**
     * Remove event listeners and clear all actions when component is deactivated
     */
    onDeactivate() {
      window.removeEventListener("keydown", this._onKeyDown);
      window.removeEventListener("keyup", this._onKeyUp);
      window.removeEventListener("blur", this._onBlur);
      this._heldCodes.clear();
      this._pressedSinceUpdate.clear();
      for (const keyType of this._keyboardMap.keys()) {
        this._report(keyType, KeyEventType.None);
      }
    }
    /**
     * Records a state with the InputManager when it changed.
     */
    _report(keyType, state) {
      if ((this._reported.get(keyType) ?? KeyEventType.None) === state) {
        return;
      }
      this._reported.set(keyType, state);
      this._inputManager?.recordKey(keyType, state);
    }
    /**
     * Maps a keyboard code to the corresponding input type
     * @param code The keyboard code to check
     * @returns The corresponding KeyType or undefined if not mapped
     */
    _getTypeFromCode(code) {
      for (const [type, codes] of this._keyboardMap) {
        if (codes.includes(code)) {
          return type;
        }
      }
      return void 0;
    }
    /**
     * Event handler for keydown events
     * @param event The keyboard event
     */
    _onKeyDown = (event) => {
      const keyType = this._getTypeFromCode(event.code);
      if (keyType === void 0) {
        return;
      }
      let codes = this._heldCodes.get(keyType);
      if (!codes) {
        codes = /* @__PURE__ */ new Set();
        this._heldCodes.set(keyType, codes);
      }
      if (!codes.has(event.code)) {
        codes.add(event.code);
        this._pressedSinceUpdate.add(keyType);
      }
    };
    /**
     * Event handler for keyup events
     * @param event The keyboard event
     */
    _onKeyUp = (event) => {
      const keyType = this._getTypeFromCode(event.code);
      if (keyType !== void 0) {
        this._heldCodes.get(keyType)?.delete(event.code);
      }
    };
    /**
     * Releases every key when the window loses focus, since key up events will not arrive.
     */
    _onBlur = () => {
      this._heldCodes.clear();
    };
    /**
     * Clean up when component is destroyed
     */
    onDestroy() {
      if (_KeyboardController._instance === this) {
        _KeyboardController._instance = null;
      }
    }
  };
  var KeyboardController = _KeyboardController;
  __publicField(KeyboardController, "TypeName", "keyboard-controller");
  // Singleton instance
  __publicField(KeyboardController, "_instance", null);
  (function(KeyboardController2) {
    let KeyPressState;
    (function(KeyPressState2) {
      KeyPressState2[KeyPressState2["None"] = 0] = "None";
      KeyPressState2[KeyPressState2["Pressed"] = 1] = "Pressed";
      KeyPressState2[KeyPressState2["Down"] = 2] = "Down";
      KeyPressState2[KeyPressState2["StayDown"] = 3] = "StayDown";
      KeyPressState2[KeyPressState2["Up"] = 4] = "Up";
    })(KeyPressState = KeyboardController2.KeyPressState || (KeyboardController2.KeyPressState = {}));
  })(KeyboardController || (KeyboardController = {}));

  // node_modules/@sorskoot/wonderland-components/dist/components/timer-controller.js
  var _TimerController = class extends Component3 {
    // The time in seconds since the first update.
    _gameTime = 0;
    _schedules = /* @__PURE__ */ new Map();
    _scheduleId = 0;
    _lastSyncSysClock = 0;
    _tickLength = 0;
    _ticksPerSecond = 20;
    // Default value
    renderPartialTicks = 0;
    elapsedPartialTicks = 0;
    static get instance() {
      return _TimerController._instance;
    }
    init() {
      if (_TimerController._instance) {
        console.error("There can only be one instance of TimerController Component");
      }
      _TimerController._instance = this;
      this._tickLength = 1 / this._ticksPerSecond;
      this._lastSyncSysClock = this._gameTime;
    }
    start() {
    }
    update(dt) {
      this._gameTime += dt;
      if (this._schedules.size === 0) {
        return;
      }
      const due = [];
      this._schedules.forEach((schedule, id) => {
        if (this._gameTime >= schedule.trigger) {
          due.push(id);
        }
      });
      const errors = [];
      for (const id of due) {
        const schedule = this._schedules.get(id);
        if (!schedule) {
          continue;
        }
        this._schedules.delete(id);
        try {
          schedule.callback();
        } catch (error) {
          errors.push(error);
        }
      }
      if (errors.length === 1) {
        throw errors[0];
      }
      if (errors.length > 1) {
        throw new AggregateError(errors, "TimerController: scheduled callbacks failed");
      }
    }
    /**
     * Schedules a callback to be called after a delay.
     */
    schedule(callback, delay) {
      const id = this._scheduleId++;
      this._schedules.set(id, {
        callback,
        trigger: this._gameTime + delay
      });
      return id;
    }
    /**
     * Unschedules a callback by its id.
     */
    unschedule(id) {
      return this._schedules.delete(id);
    }
    /**
     * Sets the number of ticks per second.
     */
    setTicksPerSecond(ticks) {
      this._ticksPerSecond = ticks;
      this._tickLength = 1 / ticks;
    }
    /**
     * Calculates and returns the number of whole ticks that have elapsed.
     * Updates partial tick tracking for smooth animations.
     *
     * @returns Number of whole ticks that have elapsed
     */
    getPartialTicks() {
      this.elapsedPartialTicks = (this._gameTime - this._lastSyncSysClock) / this._tickLength;
      this._lastSyncSysClock = this._gameTime;
      this.renderPartialTicks += this.elapsedPartialTicks;
      const i2 = Math.floor(this.renderPartialTicks);
      this.renderPartialTicks -= i2;
      return i2;
    }
  };
  var TimerController = _TimerController;
  __publicField(TimerController, "TypeName", "timer-controller");
  // Singleton
  __publicField(TimerController, "_instance");

  // node_modules/@sorskoot/wonderland-components/dist/utils/rng.js
  var FRAC = 23283064365386963e-26;
  var MULTIPLIER = 2091639;
  var CARRY_LIMIT = MULTIPLIER;
  var RNG = class {
    _seed = 0;
    _s0 = 0;
    _s1 = 0;
    _s2 = 0;
    _c = 0;
    constructor() {
      this.setSeed(Math.floor(Math.random() * 4294967295) + 1);
    }
    getSeed() {
      return this._seed;
    }
    /**
     * Seed the number generator
     * @type {number} seed - Seed value
     */
    setSeed(seed2) {
      seed2 = seed2 < 1 ? 1 / seed2 : seed2;
      this._seed = seed2;
      this._s0 = (seed2 >>> 0) * FRAC;
      seed2 = seed2 * 69069 + 1 >>> 0;
      this._s1 = seed2 * FRAC;
      seed2 = seed2 * 69069 + 1 >>> 0;
      this._s2 = seed2 * FRAC;
      this._c = 1;
      return this;
    }
    /**
     * @returns Pseudorandom value [0,1), uniformly distributed
     */
    getUniform() {
      let t2 = MULTIPLIER * this._s0 + this._c * FRAC;
      this._s0 = this._s1;
      this._s1 = this._s2;
      this._c = t2 | 0;
      this._s2 = t2 - this._c;
      return this._s2;
    }
    /**
     * @param {number} lowerBound The lower end of the range to return a value from, inclusive
     * @param {number} upperBound The upper end of the range to return a value from, inclusive
     * @returns Pseudorandom value [lowerBound, upperBound], using RNG.getUniform() to distribute the value
     */
    getUniformInt(lowerBound, upperBound) {
      let max3 = Math.max(lowerBound, upperBound);
      let min3 = Math.min(lowerBound, upperBound);
      return Math.floor(this.getUniform() * (max3 - min3 + 1)) + min3;
    }
    /**
     * @param {number} lowerBound The lower end of the range to return a value from, inclusive
     * @param {number} upperBound The upper end of the range to return a value from, inclusive
     * @returns Pseudorandom value [lowerBound, upperBound], using RNG.getUniform() to distribute the value
     */
    getUniformFloat(lowerBound, upperBound) {
      let max3 = Math.max(lowerBound, upperBound);
      let min3 = Math.min(lowerBound, upperBound);
      return this.getUniform() * (max3 - min3) + min3;
    }
    /**
     * @param mean Mean value
     * @param stddev Standard deviation. ~95% of the absolute values will be lower than 2*stddev.
     * @returns A normally distributed pseudorandom value
     */
    getNormal(mean = 0, stddev = 1) {
      let u2, v2, r2;
      do {
        u2 = 2 * this.getUniform() - 1;
        v2 = 2 * this.getUniform() - 1;
        r2 = u2 * u2 + v2 * v2;
      } while (r2 > 1 || r2 == 0);
      let gauss = u2 * Math.sqrt(-2 * Math.log(r2) / r2);
      return mean + gauss * stddev;
    }
    /**
     * @returns Pseudorandom value [1,100] inclusive, uniformly distributed
     */
    getPercentage() {
      return 1 + Math.floor(this.getUniform() * 100);
    }
    /**
     * @param {Array} array Array to pick a random item from
     * @returns Randomly picked item, null when length=0
     */
    getItem(array) {
      if (!array.length) {
        return null;
      }
      return array[Math.floor(this.getUniform() * array.length)];
    }
    /**
     * Gets random unique items from an array. Duplicate values (compared with
     * SameValueZero, so repeated object references count once) are only returned once.
     * @param array the array to get items from
     * @param amount the amount of items to get; capped at the number of unique values
     * @returns the randomly picked unique items; an empty array if there are none
     */
    getItems(array, amount) {
      const unique = Array.from(new Set(array));
      const count = Math.min(Math.max(Math.floor(amount) || 0, 0), unique.length);
      if (count === 0) {
        return [];
      }
      this.shuffleArray(unique);
      return unique.slice(0, count);
    }
    /**
     * @param {Array} array Array to randomize
     * @returns New array with randomized items
     */
    shuffle(array) {
      let result = [];
      let clone7 = array.slice();
      while (clone7.length) {
        let index = clone7.indexOf(this.getItem(clone7));
        result.push(clone7.splice(index, 1)[0]);
      }
      return result;
    }
    /**
     * @param {Object} data key = whatever, value=weight (relative probability)
     * @returns whatever
     */
    getWeightedValue(data) {
      let total = 0;
      for (let id2 in data) {
        total += data[id2];
      }
      let random4 = this.getUniform() * total;
      let id, part = 0;
      for (id in data) {
        part += data[id];
        if (random4 < part) {
          return id;
        }
      }
      return id;
    }
    /**
     * Get RNG state. Useful for storing the state and re-setting it via setState.
     * @returns Internal state
     */
    getState() {
      return [this._s0, this._s1, this._s2, this._c];
    }
    randomNonRepeatingValues(min3, max3, valueCount) {
      const count = max3 - min3;
      const values = new Array(count);
      for (let x2 = 0; x2 < count; x2++) {
        values[x2] = x2 + min3;
      }
      this.shuffleArray(values);
      let results = [];
      for (let x2 = 0; x2 < valueCount && x2 < values.length; x2++) {
        results.push(values[x2]);
      }
      return results;
    }
    shuffleArray(array) {
      for (let x2 = array.length - 1; x2 >= 0; x2--) {
        let index = this.getUniformInt(0, x2);
        const temp = array[x2];
        array[x2] = array[index];
        array[index] = temp;
      }
    }
    /**
     * Set a previously retrieved state.
     * @throws Error when the state is not a valid Alea state: three fractions in [0, 1)
     * followed by an integer carry in [0, CARRY_LIMIT), and not all zero (a state that
     * never advances).
     */
    setState(state) {
      if (state.length < 4) {
        throw new Error("RNG.setState: state must contain four values");
      }
      for (let i2 = 0; i2 < 3; i2++) {
        const v2 = state[i2];
        if (typeof v2 !== "number" || !(v2 >= 0 && v2 < 1)) {
          throw new Error(`RNG.setState: state[${i2}] must be a number in [0, 1)`);
        }
      }
      const carry = state[3];
      if (!Number.isInteger(carry) || carry < 0 || carry >= CARRY_LIMIT) {
        throw new Error(`RNG.setState: state[3] must be an integer in [0, ${CARRY_LIMIT})`);
      }
      if (state[0] === 0 && state[1] === 0 && state[2] === 0 && carry === 0) {
        throw new Error("RNG.setState: an all-zero state is invalid");
      }
      this._s0 = state[0];
      this._s1 = state[1];
      this._s2 = state[2];
      this._c = state[3];
      return this;
    }
    /**
     * Returns a cloned RNG
     */
    clone() {
      let clone7 = new RNG();
      return clone7.setState(this.getState());
    }
  };
  var rng = new RNG().setSeed(Date.now());

  // node_modules/@sorskoot/wonderland-components/dist/utils/ObjectCache.js
  var ObjectCache = class {
    #objects;
    engine;
    name;
    cacheSize;
    index;
    /**
     *
     * @param {WonderlandEngine} engine
     * @param {string} name
     * @param {number} cacheSize
     * @param {Object3D} parent
     * @param {number} components
     */
    constructor(engine, name, cacheSize, parent, components) {
      this.engine = engine;
      this.name = name;
      console.log(`creating cache: ${name} with ${cacheSize} elements`);
      this.cacheSize = cacheSize;
      this.#objects = this.engine.scene.addObjects(cacheSize, parent, components);
      this.index = 0;
    }
    reset() {
      this.index = 0;
      this.#objects.forEach((obj) => {
        obj.getComponents().forEach((c2) => {
          c2.active = false;
        });
        obj.parent = null;
        obj.resetPositionRotation();
      });
    }
    getItem() {
      if (this.index >= this.cacheSize) {
        console.warn(`Cache ${this.name} ran out of space`);
        return;
      }
      let obj = this.#objects[this.index];
      this.index++;
      return obj;
    }
  };

  // node_modules/@sorskoot/wonderland-components/dist/utils/queue.js
  var Queue = class {
    items = [];
    enqueue(item) {
      this.items.push(item);
    }
    dequeue() {
      return this.items.shift();
    }
    isEmpty() {
      return this.items.length === 0;
    }
  };

  // node_modules/@sorskoot/wonderland-components/dist/utils/rngWithWeight.js
  function rngWithWeight(array, itemsWithWeights) {
    let totalWeight = itemsWithWeights.reduce((total, itemWithWeight) => {
      return total + itemWithWeight;
    }, 0);
    let randomValue = rng.getUniformInt(0, totalWeight);
    for (let i2 = 0; i2 < itemsWithWeights.length; i2++) {
      randomValue -= itemsWithWeights[i2];
      if (randomValue <= 0) {
        return array[i2];
      }
    }
    return null;
  }

  // node_modules/@sorskoot/wonderland-components/dist/utils/MeshUtils.js
  var MeshUtils = class {
    // no need to create an instance of this class
    constructor() {
    }
    static createPlane(meshBuilder, width = 1, height = width) {
      const vertexCount = 4;
      const indexData = new Uint16Array([0, 1, 2, 1, 3, 2]);
      const mesh = meshBuilder.create({
        indexData,
        vertexCount,
        indexType: MeshIndexType.UnsignedInt
      });
      const positions = mesh.attribute(MeshAttribute.Position);
      if (positions) {
        positions.set(0, [-0.5 * width, -0.5 * height, 0]);
        positions.set(1, [0.5 * width, -0.5 * height, 0]);
        positions.set(2, [-0.5 * width, 0.5 * height, 0]);
        positions.set(3, [0.5 * width, 0.5 * height, 0]);
      }
      const texCoords = mesh.attribute(MeshAttribute.TextureCoordinate);
      if (texCoords) {
        texCoords.set(0, [0, 0]);
        texCoords.set(1, [1, 0]);
        texCoords.set(2, [0, 1]);
        texCoords.set(3, [1, 1]);
      }
      const normals = mesh.attribute(MeshAttribute.Normal);
      if (normals) {
        normals.set(0, [0, 0, 1]);
        normals.set(1, [0, 0, 1]);
        normals.set(2, [0, 0, 1]);
        normals.set(3, [0, 0, 1]);
      }
      const vcs = mesh.attribute(MeshAttribute.Color);
      if (vcs) {
        vcs.set(0, [1, 0, 0, 1]);
        vcs.set(1, [0, 1, 0, 1]);
        vcs.set(2, [0, 0, 1, 0]);
        vcs.set(3, [1, 0, 1, 0]);
      }
      mesh.update();
      return mesh;
    }
    static createBox(meshBuilder, width = 1, height = width, depth = width) {
      const vertexCount = 8;
      const indexData = new Uint16Array([
        0,
        2,
        1,
        //face front
        0,
        3,
        2,
        2,
        3,
        4,
        //face top
        2,
        4,
        5,
        1,
        2,
        5,
        //face right
        1,
        5,
        6,
        0,
        7,
        4,
        //face left
        0,
        4,
        3,
        5,
        4,
        7,
        //face back
        5,
        7,
        6,
        0,
        6,
        7,
        //face bottom 
        0,
        1,
        6
      ]);
      const mesh = meshBuilder.create({
        indexData,
        vertexCount,
        indexType: MeshIndexType.UnsignedInt
      });
      const positions = mesh.attribute(MeshAttribute.Position);
      if (positions) {
        positions.set(0, [-0.5 * width, -0.5 * height, -0.5 * depth]);
        positions.set(1, [0.5 * width, -0.5 * height, -0.5 * depth]);
        positions.set(2, [0.5 * width, 0.5 * height, -0.5 * depth]);
        positions.set(3, [-0.5 * width, 0.5 * height, -0.5 * depth]);
        positions.set(4, [-0.5 * width, 0.5 * height, 0.5 * depth]);
        positions.set(5, [0.5 * width, 0.5 * height, 0.5 * depth]);
        positions.set(6, [0.5 * width, -0.5 * height, 0.5 * depth]);
        positions.set(7, [-0.5 * width, -0.5 * height, 0.5 * depth]);
      }
      return mesh;
    }
  };

  // node_modules/@sorskoot/wonderland-components/dist/utils/sorskootLogger.js
  var SorskootLogger = class {
    debugFlagPresent = false;
    badges;
    constructor(badge = void 0, color = "#e92a7d") {
      if (typeof DEBUG !== "undefined") {
        this.debugFlagPresent = true;
      }
      const inEditor = true;
      if (!inEditor && typeof window !== "undefined" && typeof window.location?.href === "string" && window.location.href.includes("sorskoot_debugger")) {
        this.debugFlagPresent = true;
      }
      var r2 = "border-radius: 8px; padding: 2px 4px; color: white;";
      const defaultBadge = ["%cSORSKOOT", "background-color: #e92a7d; ".concat(r2)];
      if (badge) {
        this.badges = [
          `${defaultBadge[0]}%c %c${badge}`,
          defaultBadge[1],
          "",
          `background-color: ${color};`.concat(r2)
        ];
        console.dir(this.badges);
      } else {
        this.badges = defaultBadge;
      }
    }
    /**
     * Formats the message. Using this method allows you to keep the stack trace
     * intact when passing the result to console.log
     */
    f(message, ...args) {
      return [...this.badges, message, ...args];
    }
    /**
     * @deprecated Use f() instead and pass the result to console.log
     */
    log(message, ...args) {
      if (!this.debugFlagPresent)
        return;
      console.log.apply(console, [...this.badges, message, ...args]);
    }
  };

  // node_modules/@sorskoot/wonderland-components/dist/utils/Mathf.js
  var AxisX = vec3_exports.fromValues(1, 0, 0);
  var AxisY = vec3_exports.fromValues(0, 1, 0);
  var AxisZ = vec3_exports.fromValues(0, 0, 1);
  var AxisNegZ = vec3_exports.fromValues(0, 0, -1);
  var Vec3Zero = vec3_exports.fromValues(0, 0, 0);
  var Vec3One = vec3_exports.fromValues(1, 1, 1);
  var Rad2Deg = 57.29577951;
  var Deg2Rad = 0.017453292;
  function repeat(t2, length6) {
    return clamp(t2 - Math.floor(t2 / length6) * length6, 0, length6);
  }
  function fract(value) {
    return value - (value << 0);
  }
  function clamp(value, min3, max3) {
    return Math.min(Math.max(value, min3), max3);
  }
  function approximately(a2, b2) {
    return Math.abs(b2 - a2) < Math.max(1e-6 * Math.max(Math.abs(a2), Math.abs(b2)), Number.EPSILON * 8);
  }
  var Mathf = {
    Rad2Deg,
    Deg2Rad,
    repeat,
    clamp,
    approximately,
    fract
  };

  // node_modules/@sorskoot/wonderland-components/dist/utils/MathFx.js
  function sinerp(start, end, value) {
    return lerp6(start, end, Math.sin(value * Math.PI * 0.5));
  }
  function directionalAngleDelta(first, second, forward) {
    const firstClamped = Mathf.repeat(first, 360);
    const secondClamped = Mathf.repeat(second, 360);
    let forwardDistance = secondClamped - firstClamped;
    let reverseDistance = firstClamped + 360 - secondClamped;
    if (secondClamped < firstClamped) {
      reverseDistance = firstClamped - secondClamped;
      forwardDistance = secondClamped + 360 - firstClamped;
    }
    return forward ? forwardDistance : reverseDistance;
  }
  function moveTowardsAngleDirection(current, target, maxDelta, forward) {
    const currentClamped = Mathf.repeat(current, 360);
    const targetClamped = Mathf.repeat(target, 360);
    let result = currentClamped;
    if (forward) {
      if (currentClamped < targetClamped) {
        if (currentClamped + maxDelta >= targetClamped) {
          result = targetClamped;
        } else {
          result = currentClamped + maxDelta;
        }
      } else {
        if (currentClamped + maxDelta < 360) {
          result = currentClamped + maxDelta;
        } else {
          const wrapped = Mathf.repeat(currentClamped + maxDelta, 360);
          if (wrapped < targetClamped) {
            result = wrapped;
          } else {
            result = targetClamped;
          }
        }
      }
    } else {
      if (currentClamped > targetClamped) {
        if (currentClamped - maxDelta <= targetClamped) {
          result = targetClamped;
        } else {
          result = currentClamped - maxDelta;
        }
      } else {
        if (currentClamped - maxDelta > 0) {
          result = currentClamped - maxDelta;
        } else {
          const wrapped = Mathf.repeat(currentClamped - maxDelta, 360);
          if (wrapped > targetClamped) {
            result = wrapped;
          } else {
            result = targetClamped;
          }
        }
      }
    }
    return result;
  }
  var Mathfx = {
    sinerp,
    directionalAngleDelta,
    moveTowardsAngleDirection
  };

  // node_modules/@sorskoot/wonderland-components/dist/utils/NotifyPropertyChanged.js
  var NotifyPropertyChanged = class {
    propertyChanged = new Emitter();
    notifyPropertyChanged(propertyName, newValue = void 0, oldValue = void 0) {
      this.propertyChanged.notify(propertyName, newValue, oldValue);
    }
  };

  // node_modules/@sorskoot/wonderland-components/dist/utils/Observable.js
  var Observable = class {
    _observers = /* @__PURE__ */ new Set();
    _value;
    get value() {
      return this.getValue();
    }
    set value(newValue) {
      this.setValue(newValue);
    }
    constructor(initialValue) {
      this._value = initialValue;
    }
    subscribe(observer) {
      this._observers.add(observer);
      observer.update(this._value);
      return () => this._observers.delete(observer);
    }
    getValue() {
      return this._value;
    }
    setValue(newValue) {
      this._value = newValue;
      this.notify();
    }
    notify() {
      this._observers.forEach((observer) => observer.update(this._value));
    }
  };

  // node_modules/@sorskoot/wonderland-components/dist/utils/OfflineManager.js
  var _OfflineHelper = class {
    // Emitters to notify when the application goes online or offline
    wentOnline = new Emitter();
    wentOffline = new Emitter();
    /**
     * Returns the single instance of the OfflineHelper.
     * If the instance does not exist, it creates a new one.
     */
    static get instance() {
      if (!_OfflineHelper._instance) {
        _OfflineHelper._instance = new _OfflineHelper();
      }
      return _OfflineHelper._instance;
    }
    // Private constructor to prevent direct instantiation
    constructor() {
      window.addEventListener("online", this._online);
      window.addEventListener("offline", this._offline);
    }
    /**
     * Returns true if the application is offline, false otherwise.
     */
    get isOffline() {
      return !navigator.onLine;
    }
    // Private method to handle the online event
    _online = () => {
      this.wentOnline.notify();
    };
    // Private method to handle the offline event
    _offline = () => {
      this.wentOffline.notify();
    };
  };
  var OfflineHelper = _OfflineHelper;
  // Private static instance of OfflineHelper
  __publicField(OfflineHelper, "_instance");

  // node_modules/@sorskoot/wonderland-components/dist/utils/hapticFeedback.js
  function hapticFeedback(object, strength, duration) {
    const input = object.getComponent("input");
    if (input && input.xrInputSource) {
      const actuator = input.xrInputSource.gamepad?.hapticActuators?.[0];
      actuator?.pulse(strength, duration);
    }
  }
  function vibrateDevice(amount = 10) {
    if (navigator.userActivation?.hasBeenActive) {
      if ("vibrate" in navigator) {
        try {
          navigator.vibrate(amount);
        } catch (e2) {
          console.log(e2);
        }
      }
    }
  }

  // node_modules/@sorskoot/wonderland-components/dist/utils/misc.js
  function flagBitIsSet(flag, bit) {
    return (flag >> bit & 1) == 1;
  }
  var formatter = new Intl.NumberFormat("en-US", {
    style: "decimal",
    maximumFractionDigits: 0,
    useGrouping: true
  });
  function formatNumber(n) {
    return formatter.format(n);
  }
  function timeSinceEpoch() {
    const timestamp = Math.floor(Date.now() / 1e3);
    return timestamp;
  }
  function moveLastToFirst(arr) {
    if (arr.length === 0)
      return arr;
    const lastElement = arr.pop();
    if (lastElement !== void 0) {
      arr.unshift(lastElement);
    }
    return arr;
  }
  function moveFirstToLast(arr) {
    if (arr.length === 0)
      return arr;
    const firstElement = arr.shift();
    if (firstElement !== void 0) {
      arr.push(firstElement);
    }
    return arr;
  }

  // node_modules/@sorskoot/wonderland-components/dist/utils/mobile.js
  var isMobile = false;

  // node_modules/@sorskoot/wonderland-components/dist/utils/noise.js
  var Grad = class {
    x;
    y;
    z;
    constructor(x2, y2, z) {
      this.x = x2;
      this.y = y2;
      this.z = z;
    }
    dot2(x2, y2) {
      return this.x * x2 + this.y * y2;
    }
    dot3(x2, y2, z) {
      return this.x * x2 + this.y * y2 + this.z * z;
    }
  };
  var grad3 = [
    new Grad(1, 1, 0),
    new Grad(-1, 1, 0),
    new Grad(1, -1, 0),
    new Grad(-1, -1, 0),
    new Grad(1, 0, 1),
    new Grad(-1, 0, 1),
    new Grad(1, 0, -1),
    new Grad(-1, 0, -1),
    new Grad(0, 1, 1),
    new Grad(0, -1, 1),
    new Grad(0, 1, -1),
    new Grad(0, -1, -1)
  ];
  var p = [
    151,
    160,
    137,
    91,
    90,
    15,
    131,
    13,
    201,
    95,
    96,
    53,
    194,
    233,
    7,
    225,
    140,
    36,
    103,
    30,
    69,
    142,
    8,
    99,
    37,
    240,
    21,
    10,
    23,
    190,
    6,
    148,
    247,
    120,
    234,
    75,
    0,
    26,
    197,
    62,
    94,
    252,
    219,
    203,
    117,
    35,
    11,
    32,
    57,
    177,
    33,
    88,
    237,
    149,
    56,
    87,
    174,
    20,
    125,
    136,
    171,
    168,
    68,
    175,
    74,
    165,
    71,
    134,
    139,
    48,
    27,
    166,
    77,
    146,
    158,
    231,
    83,
    111,
    229,
    122,
    60,
    211,
    133,
    230,
    220,
    105,
    92,
    41,
    55,
    46,
    245,
    40,
    244,
    102,
    143,
    54,
    65,
    25,
    63,
    161,
    1,
    216,
    80,
    73,
    209,
    76,
    132,
    187,
    208,
    89,
    18,
    169,
    200,
    196,
    135,
    130,
    116,
    188,
    159,
    86,
    164,
    100,
    109,
    198,
    173,
    186,
    3,
    64,
    52,
    217,
    226,
    250,
    124,
    123,
    5,
    202,
    38,
    147,
    118,
    126,
    255,
    82,
    85,
    212,
    207,
    206,
    59,
    227,
    47,
    16,
    58,
    17,
    182,
    189,
    28,
    42,
    223,
    183,
    170,
    213,
    119,
    248,
    152,
    2,
    44,
    154,
    163,
    70,
    221,
    153,
    101,
    155,
    167,
    43,
    172,
    9,
    129,
    22,
    39,
    253,
    19,
    98,
    108,
    110,
    79,
    113,
    224,
    232,
    178,
    185,
    112,
    104,
    218,
    246,
    97,
    228,
    251,
    34,
    242,
    193,
    238,
    210,
    144,
    12,
    191,
    179,
    162,
    241,
    81,
    51,
    145,
    235,
    249,
    14,
    239,
    107,
    49,
    192,
    214,
    31,
    181,
    199,
    106,
    157,
    184,
    84,
    204,
    176,
    115,
    121,
    50,
    45,
    127,
    4,
    150,
    254,
    138,
    236,
    205,
    93,
    222,
    114,
    67,
    29,
    24,
    72,
    243,
    141,
    128,
    195,
    78,
    66,
    215,
    61,
    156,
    180
  ];
  var perm = new Array(512);
  var gradP = new Array(512);
  function seed(seed2) {
    if (seed2 > 0 && seed2 < 1) {
      seed2 *= 65536;
    }
    seed2 = Math.floor(seed2);
    if (seed2 < 256) {
      seed2 |= seed2 << 8;
    }
    for (var i2 = 0; i2 < 256; i2++) {
      var v2;
      if (i2 & 1) {
        v2 = p[i2] ^ seed2 & 255;
      } else {
        v2 = p[i2] ^ seed2 >> 8 & 255;
      }
      perm[i2] = perm[i2 + 256] = v2;
      gradP[i2] = gradP[i2 + 256] = grad3[v2 % 12];
    }
  }
  seed(0);
  var F2 = 0.5 * (Math.sqrt(3) - 1);
  var G2 = (3 - Math.sqrt(3)) / 6;
  var F3 = 1 / 3;
  var G3 = 1 / 6;
  function simplex2(xin, yin) {
    var n0, n1, n2;
    var s = (xin + yin) * F2;
    var i2 = Math.floor(xin + s);
    var j2 = Math.floor(yin + s);
    var t2 = (i2 + j2) * G2;
    var x0 = xin - i2 + t2;
    var y0 = yin - j2 + t2;
    var i1, j1;
    if (x0 > y0) {
      i1 = 1;
      j1 = 0;
    } else {
      i1 = 0;
      j1 = 1;
    }
    var x1 = x0 - i1 + G2;
    var y1 = y0 - j1 + G2;
    var x2 = x0 - 1 + 2 * G2;
    var y2 = y0 - 1 + 2 * G2;
    i2 &= 255;
    j2 &= 255;
    var gi0 = gradP[i2 + perm[j2]];
    var gi1 = gradP[i2 + i1 + perm[j2 + j1]];
    var gi2 = gradP[i2 + 1 + perm[j2 + 1]];
    var t0 = 0.5 - x0 * x0 - y0 * y0;
    if (t0 < 0) {
      n0 = 0;
    } else {
      t0 *= t0;
      n0 = t0 * t0 * gi0.dot2(x0, y0);
    }
    var t1 = 0.5 - x1 * x1 - y1 * y1;
    if (t1 < 0) {
      n1 = 0;
    } else {
      t1 *= t1;
      n1 = t1 * t1 * gi1.dot2(x1, y1);
    }
    var t22 = 0.5 - x2 * x2 - y2 * y2;
    if (t22 < 0) {
      n2 = 0;
    } else {
      t22 *= t22;
      n2 = t22 * t22 * gi2.dot2(x2, y2);
    }
    return 70 * (n0 + n1 + n2);
  }
  function simplex3(xin, yin, zin) {
    var n0, n1, n2, n3;
    var s = (xin + yin + zin) * F3;
    var i2 = Math.floor(xin + s);
    var j2 = Math.floor(yin + s);
    var k = Math.floor(zin + s);
    var t2 = (i2 + j2 + k) * G3;
    var x0 = xin - i2 + t2;
    var y0 = yin - j2 + t2;
    var z0 = zin - k + t2;
    var i1, j1, k1;
    var i22, j22, k2;
    if (x0 >= y0) {
      if (y0 >= z0) {
        i1 = 1;
        j1 = 0;
        k1 = 0;
        i22 = 1;
        j22 = 1;
        k2 = 0;
      } else if (x0 >= z0) {
        i1 = 1;
        j1 = 0;
        k1 = 0;
        i22 = 1;
        j22 = 0;
        k2 = 1;
      } else {
        i1 = 0;
        j1 = 0;
        k1 = 1;
        i22 = 1;
        j22 = 0;
        k2 = 1;
      }
    } else {
      if (y0 < z0) {
        i1 = 0;
        j1 = 0;
        k1 = 1;
        i22 = 0;
        j22 = 1;
        k2 = 1;
      } else if (x0 < z0) {
        i1 = 0;
        j1 = 1;
        k1 = 0;
        i22 = 0;
        j22 = 1;
        k2 = 1;
      } else {
        i1 = 0;
        j1 = 1;
        k1 = 0;
        i22 = 1;
        j22 = 1;
        k2 = 0;
      }
    }
    var x1 = x0 - i1 + G3;
    var y1 = y0 - j1 + G3;
    var z1 = z0 - k1 + G3;
    var x2 = x0 - i22 + 2 * G3;
    var y2 = y0 - j22 + 2 * G3;
    var z2 = z0 - k2 + 2 * G3;
    var x3 = x0 - 1 + 3 * G3;
    var y3 = y0 - 1 + 3 * G3;
    var z3 = z0 - 1 + 3 * G3;
    i2 &= 255;
    j2 &= 255;
    k &= 255;
    var gi0 = gradP[i2 + perm[j2 + perm[k]]];
    var gi1 = gradP[i2 + i1 + perm[j2 + j1 + perm[k + k1]]];
    var gi2 = gradP[i2 + i22 + perm[j2 + j22 + perm[k + k2]]];
    var gi3 = gradP[i2 + 1 + perm[j2 + 1 + perm[k + 1]]];
    var t0 = 0.6 - x0 * x0 - y0 * y0 - z0 * z0;
    if (t0 < 0) {
      n0 = 0;
    } else {
      t0 *= t0;
      n0 = t0 * t0 * gi0.dot3(x0, y0, z0);
    }
    var t1 = 0.6 - x1 * x1 - y1 * y1 - z1 * z1;
    if (t1 < 0) {
      n1 = 0;
    } else {
      t1 *= t1;
      n1 = t1 * t1 * gi1.dot3(x1, y1, z1);
    }
    var t22 = 0.6 - x2 * x2 - y2 * y2 - z2 * z2;
    if (t22 < 0) {
      n2 = 0;
    } else {
      t22 *= t22;
      n2 = t22 * t22 * gi2.dot3(x2, y2, z2);
    }
    var t3 = 0.6 - x3 * x3 - y3 * y3 - z3 * z3;
    if (t3 < 0) {
      n3 = 0;
    } else {
      t3 *= t3;
      n3 = t3 * t3 * gi3.dot3(x3, y3, z3);
    }
    return 32 * (n0 + n1 + n2 + n3);
  }
  function fade(t2) {
    return t2 * t2 * t2 * (t2 * (t2 * 6 - 15) + 10);
  }
  function lerp7(a2, b2, t2) {
    return (1 - t2) * a2 + t2 * b2;
  }
  function perlin2(x2, y2) {
    var X = Math.floor(x2), Y = Math.floor(y2);
    x2 = x2 - X;
    y2 = y2 - Y;
    X = X & 255;
    Y = Y & 255;
    var n00 = gradP[X + perm[Y]].dot2(x2, y2);
    var n01 = gradP[X + perm[Y + 1]].dot2(x2, y2 - 1);
    var n10 = gradP[X + 1 + perm[Y]].dot2(x2 - 1, y2);
    var n11 = gradP[X + 1 + perm[Y + 1]].dot2(x2 - 1, y2 - 1);
    var u2 = fade(x2);
    return lerp7(lerp7(n00, n10, u2), lerp7(n01, n11, u2), fade(y2));
  }
  function perlin3(x2, y2, z) {
    var X = Math.floor(x2), Y = Math.floor(y2), Z = Math.floor(z);
    x2 = x2 - X;
    y2 = y2 - Y;
    z = z - Z;
    X = X & 255;
    Y = Y & 255;
    Z = Z & 255;
    var n000 = gradP[X + perm[Y + perm[Z]]].dot3(x2, y2, z);
    var n001 = gradP[X + perm[Y + perm[Z + 1]]].dot3(x2, y2, z - 1);
    var n010 = gradP[X + perm[Y + 1 + perm[Z]]].dot3(x2, y2 - 1, z);
    var n011 = gradP[X + perm[Y + 1 + perm[Z + 1]]].dot3(x2, y2 - 1, z - 1);
    var n100 = gradP[X + 1 + perm[Y + perm[Z]]].dot3(x2 - 1, y2, z);
    var n101 = gradP[X + 1 + perm[Y + perm[Z + 1]]].dot3(x2 - 1, y2, z - 1);
    var n110 = gradP[X + 1 + perm[Y + 1 + perm[Z]]].dot3(x2 - 1, y2 - 1, z);
    var n111 = gradP[X + 1 + perm[Y + 1 + perm[Z + 1]]].dot3(x2 - 1, y2 - 1, z - 1);
    var u2 = fade(x2);
    var v2 = fade(y2);
    var w2 = fade(z);
    return lerp7(lerp7(lerp7(n000, n100, u2), lerp7(n001, n101, u2), w2), lerp7(lerp7(n010, n110, u2), lerp7(n011, n111, u2), w2), v2);
  }
  var Noise = {
    simplex2,
    simplex3,
    perlin2,
    perlin3,
    seed
  };

  // node_modules/@sorskoot/wonderland-components/dist/utils/Assert.js
  var Assert = class {
    /**
     * Asserts that a value is a string.
     * @param value - The value to check
     * @throws Error if the value is not a string
     */
    static isString(value) {
      if (typeof value !== "string") {
        throw new Error("Value must be a string");
      }
    }
    /**
     * Asserts that a value is a number.
     * @param value - The value to check
     * @throws Error if the value is not a number
     */
    static isNumber(value) {
      if (typeof value !== "number") {
        throw new Error("Value must be a number");
      }
    }
    /**
     * Asserts that an object has a specific key.
     * @param obj - The object to check
     * @param key - The key to verify exists on the object
     * @throws Error if the key does not exist on the object
     */
    static hasKey(obj, key) {
      if (!(key in obj)) {
        throw new Error(`Property ${String(key)} is missing`);
      }
    }
    /**
     * Asserts that a value is not null or undefined.
     * @param value - The value to check
     * @throws Error if the value is null or undefined
     */
    static isNotNull(value) {
      if (value == null) {
        throw new Error("Value cannot be null or undefined");
      }
    }
    /**
     * Asserts that a value is a boolean.
     * @param value - The value to check
     * @throws Error if the value is not a boolean
     */
    static isBoolean(value) {
      if (typeof value !== "boolean") {
        throw new Error("Value must be a boolean");
      }
    }
    /**
     * Asserts that a value is an array.
     * @param value - The value to check
     * @throws Error if the value is not an array
     */
    static isArray(value) {
      if (!Array.isArray(value)) {
        throw new Error("Value must be an array");
      }
    }
    /**
     * Asserts that a value is an object (not null, not an array).
     * @param value - The value to check
     * @throws Error if the value is not an object
     */
    static isObject(value) {
      if (typeof value !== "object" || value === null || Array.isArray(value)) {
        throw new Error("Value must be an object");
      }
    }
    /**
     * Asserts that a value is a function.
     * @param value - The value to check
     * @throws Error if the value is not a function
     */
    static isFunction(value) {
      if (typeof value !== "function") {
        throw new Error("Value must be a function");
      }
    }
    /**
     * Asserts that a value is an instance of a specific class.
     * @param value - The value to check
     * @param constructor - The constructor to check against
     * @throws Error if the value is not an instance of the specified class
     */
    static isInstanceOf(value, constructor) {
      if (!(value instanceof constructor)) {
        throw new Error(`Value must be an instance of ${constructor.name}`);
      }
    }
  };

  // node_modules/@sorskoot/wonderland-components/dist/utils/Signal.js
  var STOP_PROPAGATION = "stop_propagation";
  var Signal = class {
    _receivers = [];
    _modifyCount = 0;
    /**
     * Adds a new signal listener
     * @param receiver - The function to call when the signal is dispatched
     * @param scope - The scope to apply when calling the receiver
     */
    add(receiver, scope) {
      Assert.isNotNull(receiver);
      this._receivers.push({ receiver, scope });
      ++this._modifyCount;
    }
    /**
     * Adds a new signal listener to the top of the stack
     * @param receiver - The function to call when the signal is dispatched
     * @param scope - The scope to apply when calling the receiver
     */
    addToTop(receiver, scope) {
      Assert.isNotNull(receiver);
      this._receivers.unshift({ receiver, scope });
      ++this._modifyCount;
    }
    /**
     * Dispatches the signal to all receivers
     * @param payload - Arguments to pass to the receivers
     * @returns STOP_PROPAGATION if propagation was stopped, void otherwise
     */
    dispatch(...payload) {
      const modifyState = this._modifyCount;
      const n = this._receivers.length;
      for (let i2 = 0; i2 < n; ++i2) {
        const { receiver, scope } = this._receivers[i2];
        if (receiver.apply(scope, payload) === STOP_PROPAGATION) {
          return STOP_PROPAGATION;
        }
        if (modifyState !== this._modifyCount) {
          return STOP_PROPAGATION;
        }
      }
    }
    /**
     * Removes a specific receiver
     * @param receiver - The receiver to remove
     */
    remove(receiver) {
      let index = null;
      const n = this._receivers.length;
      for (let i2 = 0; i2 < n; ++i2) {
        if (this._receivers[i2].receiver === receiver) {
          index = i2;
          break;
        }
      }
      if (index === null) {
        throw new Error("Receiver not found in list");
      }
      this._receivers.splice(index, 1);
      ++this._modifyCount;
    }
    /**
     * Removes all receivers
     */
    removeAll() {
      this._receivers = [];
      ++this._modifyCount;
    }
  };

  // node_modules/@sorskoot/wonderland-components/dist/utils/MaterialPool.js
  var _MaterialPool = class {
    _materials = /* @__PURE__ */ new Map();
    constructor() {
    }
    /**
     * Returns the singleton instance of MaterialPool
     */
    static get instance() {
      if (!_MaterialPool._instance) {
        _MaterialPool._instance = new _MaterialPool();
      }
      return _MaterialPool._instance;
    }
    /**
     * Gets a material from the pool or creates and stores it if it doesn't exist
     *
     * @param name - Unique identifier for the material
     * @param createMaterial - Function that creates the material if it doesn't exist in the pool
     * @returns The requested material
     */
    getOrSetMaterial(name, createMaterial) {
      if (!this._materials.has(name)) {
        const material = createMaterial();
        this._materials.set(name, material);
      }
      return this._materials.get(name);
    }
  };
  var MaterialPool = _MaterialPool;
  __publicField(MaterialPool, "_instance");

  // node_modules/@sorskoot/wonderland-components/dist/utils/ServiceLocator.js
  function isComponentClass(token) {
    return typeof token === "function" && "TypeName" in token && typeof token.TypeName === "string";
  }
  var ORIGINAL_CLASS = Symbol("original-class");
  function register(token) {
    const Wrapped = class extends token {
      constructor(...args) {
        super(...args);
        SL.register(token, this);
      }
    };
    const staticNames = Object.getOwnPropertyNames(token).filter((n) => n !== "prototype" && n !== "name" && n !== "length");
    for (const name of staticNames) {
      try {
        const desc = Object.getOwnPropertyDescriptor(token, name);
        if (desc)
          Object.defineProperty(Wrapped, name, desc);
      } catch {
      }
    }
    Reflect.defineProperty(Wrapped, ORIGINAL_CLASS, {
      value: token,
      writable: false,
      enumerable: false,
      configurable: false
    });
    return Wrapped;
  }
  function registerComponent(token) {
    if (!isComponentClass(token)) {
      throw new Error(`@registerComponent can only be used on Wonderland Components`);
    }
    const originalInit = token.prototype.init;
    token.prototype.init = function(...args) {
      SL.register(token, this);
      if (typeof originalInit === "function") {
        originalInit.apply(this, args);
      }
    };
    return token;
  }
  function inject(token) {
    return function(target, propertyKey) {
      SL.inject(target, propertyKey, token);
    };
  }
  var _SL = class {
    /**
     * Register an instance for a constructor token.
     *
     * Logs an error if the token is already registered.
     */
    static register(token, instance) {
      const normalized = Reflect.get(token, ORIGINAL_CLASS) || token;
      if (_SL.registry.has(normalized)) {
        console.error(`ServiceLocator: ${normalized.name} already registered.`);
      } else {
        _SL.registry.set(normalized, instance);
      }
    }
    /**
     * Retrieve an instance for a constructor token.
     *
     * If not present and the token is not a Wonderland Component class, the locator will attempt to
     * construct and register a default instance (works only for parameterless constructors).
     *
     * Throws if no instance is registered for a Wonderland Component class.
     */
    static get(token) {
      const normalized = Reflect.get(token, ORIGINAL_CLASS) || token;
      let instance = _SL.registry.get(normalized);
      if (!instance) {
        if (!isComponentClass(normalized)) {
          try {
            instance = new normalized();
            _SL.registry.set(normalized, instance);
          } catch (err) {
            throw new Error(`ServiceLocator: Failed to construct ${normalized.name}: ${err.message}`);
          }
        } else {
          throw new Error(`ServiceLocator: No instance registered for ${normalized.name}`);
        }
      }
      return instance;
    }
    /**
     * Define a lazy property on the target that resolves the requested token from the registry.
     *
     * The injected value is cached on the concrete instance using a non-enumerable property
     * to avoid prototype-level shared caches.
     */
    static inject(target, propertyKey, token) {
      const cacheKey = `__service_locator_cache_${propertyKey}`;
      Object.defineProperty(target, propertyKey, {
        get: function() {
          if (Object.prototype.hasOwnProperty.call(this, cacheKey)) {
            return this[cacheKey];
          }
          const resolved = _SL.get(token);
          Object.defineProperty(this, cacheKey, {
            value: resolved,
            writable: false,
            enumerable: false,
            configurable: true
          });
          return resolved;
        },
        enumerable: true,
        configurable: true
      });
    }
    /**
     * Clear the entire registry.
     *
     * Useful for tests / resetting state.
     */
    static clear() {
      _SL.registry.clear();
    }
  };
  var SL = _SL;
  __publicField(SL, "registry", /* @__PURE__ */ new Map());
  var ServiceLocator = {
    register,
    inject,
    registerComponent,
    get: SL.get,
    clear: SL.clear,
    registerInstance: SL.register
  };

  // node_modules/@sorskoot/wonderland-components/dist/utils/UniqueStack.js
  var UniqueStack = class {
    /**
     * Internal array to store unique items.
     */
    _items = [];
    /**
     * Pushes an item onto the stack if it is not already present.
     * @param item The item to push onto the stack.
     */
    push(item) {
      if (!this._items.includes(item)) {
        this._items.push(item);
      }
    }
    /**
     * Removes and returns the last item from the stack.
     * @returns The last item from the stack, or undefined if the stack is empty.
     */
    pop() {
      return this._items.pop();
    }
    /**
     * Gets a copy of the items in the stack.
     * @returns A copy of the stack's items.
     */
    get items() {
      return [...this._items];
    }
    /**
     * Iterates over the stack's items in reverse order.
     * @returns An iterator for the stack's items in reverse order.
     */
    iterateBackwards() {
      return this._items.slice().reverse().values();
    }
    /**
     * Finds the first element from the end of the stack that fulfills a given condition.
     * @param predicate A function that takes an item and returns true if the condition is met.
     * @returns The first element that fulfills the condition, or undefined if none is found.
     */
    findFromEnd(predicate) {
      for (let i2 = this._items.length - 1; i2 >= 0; i2--) {
        if (predicate(this._items[i2])) {
          return this._items[i2];
        }
      }
      return void 0;
    }
    /**
     * Returns the index of the specified item in the stack.
     * If the item is not found, it returns -1.
     *
     * @param item - The item to locate in the stack.
     * @returns The zero-based index of the item, or -1 if the item is not found.
     */
    indexOf(item) {
      return this._items.indexOf(item);
    }
  };

  // node_modules/@sorskoot/wonderland-components/dist/utils/DataLoader.js
  async function loadRemoteData(url) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.statusText}`);
      }
      if (url.endsWith(".json")) {
        const data = await response.json();
        return data;
      } else {
        const arrayBuffer = await response.arrayBuffer();
        const rawData = new Uint8Array(arrayBuffer);
        const data = decode(rawData);
        return data;
      }
    } catch (error) {
      console.error(`Error loading data (${url}):`, error);
      throw error;
    }
  }

  // node_modules/@sorskoot/wonderland-components/dist/coroutines/Coroutine.js
  var Coroutine = class {
    generator;
    _running = false;
    _stopped = false;
    _stopAfterStep = false;
    constructor(generator) {
      this.generator = generator;
    }
    /** True once the coroutine has been stopped; it never advances again. */
    get stopped() {
      return this._stopped;
    }
    /**
     * Advances the generator by one step.
     * @returns false when the coroutine finished or was stopped and should be removed.
     */
    update(deltaTime) {
      if (this._stopped) {
        return false;
      }
      let done;
      this._running = true;
      try {
        done = this.generator.next(deltaTime).done;
      } finally {
        this._running = false;
      }
      if (this._stopAfterStep) {
        this._stopAfterStep = false;
        if (!done) {
          this.generator.return();
        }
        return false;
      }
      return !done;
    }
    /**
     * Stops the coroutine by calling the generator's `return()`, so its `finally` blocks
     * run (ADR-0003). Cleanup must be synchronous: a `yield` inside `finally` is not
     * resumed. Errors thrown by `finally` blocks propagate to the caller. Calling it from
     * inside the coroutine's own step defers `return()` until that step finishes.
     */
    stop() {
      if (this._stopped) {
        return;
      }
      this._stopped = true;
      if (this._running) {
        this._stopAfterStep = true;
        return;
      }
      this.generator.return();
    }
  };

  // node_modules/@sorskoot/wonderland-components/dist/coroutines/CoroutineManager.js
  var CoroutineManager = class {
    coroutines = /* @__PURE__ */ new Map();
    nextId = 0;
    addCoroutine(coroutine) {
      const id = this.nextId++;
      this.coroutines.set(id, coroutine);
      return id;
    }
    /**
     * Stops a coroutine and removes it. The generator's `return()` is called, so its
     * `finally` blocks run (ADR-0003); see {@link Coroutine.stop}. Unknown or finished ids
     * are ignored. The coroutine is removed even if a `finally` block throws.
     */
    stopCoroutine(id) {
      const coroutine = this.coroutines.get(id);
      if (!coroutine) {
        return;
      }
      this.coroutines.delete(id);
      coroutine.stop();
    }
    /**
     * Advances every coroutine that was running when the update started. Coroutines
     * added during this update first advance on the next update; coroutines stopped
     * during this update are not advanced.
     */
    update(deltaTime) {
      const running = Array.from(this.coroutines.entries());
      for (const [id, coroutine] of running) {
        if (this.coroutines.get(id) !== coroutine) {
          continue;
        }
        if (!coroutine.update(deltaTime)) {
          this.coroutines.delete(id);
        }
      }
    }
  };

  // node_modules/@sorskoot/wonderland-components/dist/coroutines/YieldInstructions.js
  function* waitForSeconds(seconds) {
    let elapsedTime = 0;
    while (elapsedTime < seconds) {
      const deltaTime = yield;
      elapsedTime += deltaTime;
    }
  }
  function* waitForCondition(conditionFn) {
    while (!conditionFn()) {
      yield;
    }
  }
  function* waitForPromise(promise) {
    let isSettled = false;
    let isRejected = false;
    let result;
    let error;
    promise.then((res) => {
      isSettled = true;
      result = res;
    }, (err) => {
      isSettled = true;
      isRejected = true;
      error = err;
    });
    while (!isSettled) {
      yield;
    }
    if (isRejected) {
      throw error;
    }
    return result;
  }

  // node_modules/@wonderlandengine/components/dist/index.js
  var dist_exports3 = {};
  __export(dist_exports3, {
    ARCamera8thwall: () => ARCamera8thwall,
    Anchor: () => Anchor,
    AudioChannel: () => AudioChannel,
    AudioListener: () => AudioListener,
    AudioManager: () => AudioManager,
    AudioSource: () => AudioSource,
    Cursor: () => Cursor,
    CursorTarget: () => CursorTarget,
    DEF_PLAYER_COUNT: () => DEF_PLAYER_COUNT,
    DebugObject: () => DebugObject,
    DeviceOrientationLook: () => DeviceOrientationLook,
    EmptyAudioManager: () => EmptyAudioManager,
    FingerCursor: () => FingerCursor,
    FixedFoveation: () => FixedFoveation,
    HandTracking: () => HandTracking,
    HitTestLocation: () => HitTestLocation,
    HowlerAudioListener: () => HowlerAudioListener,
    HowlerAudioSource: () => HowlerAudioSource,
    ImageTexture: () => ImageTexture,
    InputProfile: () => InputProfile,
    MouseLookComponent: () => MouseLookComponent,
    OrbitalCamera: () => OrbitalCamera,
    PanningType: () => PanningType,
    PlaneDetection: () => PlaneDetection,
    PlayState: () => PlayState,
    PlayerHeight: () => PlayerHeight,
    TargetFramerate: () => TargetFramerate,
    TeleportComponent: () => TeleportComponent,
    Trail: () => Trail,
    TwoJointIkSolver: () => TwoJointIkSolver,
    VideoTexture: () => VideoTexture,
    VrModeActiveSwitch: () => VrModeActiveSwitch,
    Vrm: () => Vrm,
    WasdControlsComponent: () => WasdControlsComponent,
    globalAudioManager: () => globalAudioManager,
    isPointLocalOnXRPlanePolygon: () => isPointLocalOnXRPlanePolygon,
    isPointWorldOnXRPlanePolygon: () => isPointWorldOnXRPlanePolygon,
    loadAudio: () => loadAudio
  });

  // node_modules/@wonderlandengine/components/dist/8thwall-camera.js
  var __decorate14 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var ARCamera8thwall = class extends Component3 {
    deprecated;
  };
  __publicField(ARCamera8thwall, "TypeName", "8thwall-camera");
  __decorate14([
    property.bool(true)
  ], ARCamera8thwall.prototype, "deprecated", void 0);

  // node_modules/@wonderlandengine/components/dist/utils/webxr.js
  var tempVec = new Float32Array(3);
  var tempQuat2 = new Float32Array(4);
  function setXRRigidTransformLocal(o2, transform) {
    const r2 = transform.orientation;
    tempQuat2[0] = r2.x;
    tempQuat2[1] = r2.y;
    tempQuat2[2] = r2.z;
    tempQuat2[3] = r2.w;
    const t2 = transform.position;
    tempVec[0] = t2.x;
    tempVec[1] = t2.y;
    tempVec[2] = t2.z;
    o2.resetPositionRotation();
    o2.setRotationLocal(tempQuat2);
    o2.translateLocal(tempVec);
  }

  // node_modules/@wonderlandengine/components/dist/anchor.js
  var __decorate15 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var tempVec33 = new Float32Array(3);
  var tempQuat3 = new Float32Array(4);
  var _anchors, _addAnchor, addAnchor_fn, _removeAnchor, removeAnchor_fn, _getFrame, getFrame_fn, _createAnchor, createAnchor_fn, _onAddAnchor, onAddAnchor_fn, _onRestoreAnchor, onRestoreAnchor_fn, _onCreate, onCreate_fn;
  var _Anchor = class extends Component3 {
    constructor() {
      super(...arguments);
      __privateAdd(this, _getFrame);
      __privateAdd(this, _createAnchor);
      __privateAdd(this, _onAddAnchor);
      __privateAdd(this, _onRestoreAnchor);
      __privateAdd(this, _onCreate);
      __publicField(this, "persist", false);
      /** Unique identifier to load a persistent anchor from, or empty/null if unknown */
      __publicField(this, "uuid", null);
      /** The xrAnchor, if created */
      __publicField(this, "xrAnchor", null);
      /** Emits events when the anchor is created either by being restored or newly created */
      __publicField(this, "onCreate", new Emitter());
      /** Whether the anchor is currently being tracked */
      __publicField(this, "visible", false);
      /** Emits an event when this anchor starts tracking */
      __publicField(this, "onTrackingFound", new Emitter());
      /** Emits an event when this anchor stops tracking */
      __publicField(this, "onTrackingLost", new Emitter());
      /** XRFrame to use for creating the anchor */
      __publicField(this, "xrFrame", null);
      /** XRHitTestResult to use for creating the anchor */
      __publicField(this, "xrHitResult", null);
    }
    /** Retrieve all anchors of the current scene */
    static getAllAnchors() {
      return __privateGet(_Anchor, _anchors);
    }
    /**
     * Create a new anchor
     *
     * @param o Object to attach the component to
     * @param params Parameters for the anchor component
     * @param frame XRFrame to use for anchor cration, if null, will use the current frame if available
     * @param hitResult Optional hit-test result to create the anchor with
     * @returns Promise for the newly created anchor component
     */
    static create(o2, params, frame, hitResult) {
      const a2 = o2.addComponent(_Anchor, { ...params, active: false });
      if (a2 === null)
        return null;
      a2.xrHitResult = hitResult ?? null;
      a2.xrFrame = frame ?? null;
      a2.onCreate.once(() => (a2.xrFrame = null, a2.xrHitResult = null));
      a2.active = true;
      return a2.onCreate.promise();
    }
    start() {
      if (this.uuid && this.engine.xr) {
        this.persist = true;
        if (this.engine.xr.session.restorePersistentAnchor === void 0) {
          console.warn("anchor: Persistent anchors are not supported by your client. Ignoring persist property.");
        }
        this.engine.xr.session.restorePersistentAnchor(this.uuid).then(__privateMethod(this, _onRestoreAnchor, onRestoreAnchor_fn).bind(this));
      } else if (__privateMethod(this, _getFrame, getFrame_fn).call(this)) {
        __privateMethod(this, _createAnchor, createAnchor_fn).call(this).then(__privateMethod(this, _onAddAnchor, onAddAnchor_fn).bind(this));
      } else {
        throw new Error("Anchors can only be created during the XR frame in an active XR session");
      }
    }
    update() {
      if (!this.xrAnchor || !this.engine.xr)
        return;
      const pose = this.engine.xr.frame.getPose(this.xrAnchor.anchorSpace, this.engine.xr.currentReferenceSpace);
      const visible = !!pose;
      if (visible != this.visible) {
        this.visible = visible;
        (visible ? this.onTrackingFound : this.onTrackingLost).notify(this);
      }
      if (pose) {
        setXRRigidTransformLocal(this.object, pose.transform);
      }
    }
    onDestroy() {
      var _a12;
      __privateMethod(_a12 = _Anchor, _removeAnchor, removeAnchor_fn).call(_a12, this);
    }
  };
  var Anchor = _Anchor;
  _anchors = new WeakMap();
  _addAnchor = new WeakSet();
  addAnchor_fn = function(anchor) {
    __privateGet(_Anchor, _anchors).push(anchor);
  };
  _removeAnchor = new WeakSet();
  removeAnchor_fn = function(anchor) {
    const index = __privateGet(_Anchor, _anchors).indexOf(anchor);
    if (index < 0)
      return;
    __privateGet(_Anchor, _anchors).splice(index, 1);
  };
  _getFrame = new WeakSet();
  getFrame_fn = function() {
    return this.xrFrame || this.engine.xr.frame;
  };
  _createAnchor = new WeakSet();
  createAnchor_fn = async function() {
    if (!__privateMethod(this, _getFrame, getFrame_fn).call(this).createAnchor) {
      throw new Error("Cannot create anchor - anchors not supported, did you enable the 'anchors' WebXR feature?");
    }
    if (this.xrHitResult) {
      if (this.xrHitResult.createAnchor === void 0) {
        throw new Error("Requested anchor on XRHitTestResult, but WebXR hit-test feature is not available.");
      }
      return this.xrHitResult.createAnchor();
    } else {
      this.object.getTranslationWorld(tempVec33);
      tempQuat3.set(this.object.rotationWorld);
      const rotation = tempQuat3;
      const anchorPose = new XRRigidTransform({ x: tempVec33[0], y: tempVec33[1], z: tempVec33[2] }, { x: rotation[0], y: rotation[1], z: rotation[2], w: rotation[3] });
      return __privateMethod(this, _getFrame, getFrame_fn).call(this)?.createAnchor(anchorPose, this.engine.xr.currentReferenceSpace);
    }
  };
  _onAddAnchor = new WeakSet();
  onAddAnchor_fn = function(anchor) {
    if (!anchor)
      return;
    if (this.persist) {
      if (anchor.requestPersistentHandle !== void 0) {
        anchor.requestPersistentHandle().then((uuid) => {
          var _a12;
          this.uuid = uuid;
          __privateMethod(this, _onCreate, onCreate_fn).call(this, anchor);
          __privateMethod(_a12 = _Anchor, _addAnchor, addAnchor_fn).call(_a12, this);
        });
        return;
      } else {
        console.warn("anchor: Persistent anchors are not supported by your client. Ignoring persist property.");
      }
    }
    __privateMethod(this, _onCreate, onCreate_fn).call(this, anchor);
  };
  _onRestoreAnchor = new WeakSet();
  onRestoreAnchor_fn = function(anchor) {
    __privateMethod(this, _onCreate, onCreate_fn).call(this, anchor);
  };
  _onCreate = new WeakSet();
  onCreate_fn = function(anchor) {
    this.xrAnchor = anchor;
    this.onCreate.notify(this);
  };
  __privateAdd(Anchor, _addAnchor);
  __privateAdd(Anchor, _removeAnchor);
  __publicField(Anchor, "TypeName", "anchor");
  /* Static management of all anchors */
  __privateAdd(Anchor, _anchors, []);
  __decorate15([
    property.bool(false)
  ], Anchor.prototype, "persist", void 0);
  __decorate15([
    property.string()
  ], Anchor.prototype, "uuid", void 0);

  // node_modules/@wonderlandengine/components/dist/cursor-target.js
  var CursorTarget = class extends Component3 {
    /** Emitter for events when the target is hovered */
    onHover = new Emitter();
    /** Emitter for events when the target is unhovered */
    onUnhover = new Emitter();
    /** Emitter for events when the target is clicked */
    onClick = new Emitter();
    /** Emitter for events when the cursor moves on the target */
    onMove = new Emitter();
    /** Emitter for events when the user pressed the select button on the target */
    onDown = new Emitter();
    /** Emitter for events when the user unpressed the select button on the target */
    onUp = new Emitter();
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    this.onHover.add(f);
     */
    addHoverFunction(f2) {
      this.onHover.add(f2);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    this.onHover.remove(f);
     */
    removeHoverFunction(f2) {
      this.onHover.remove(f2);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    this.onUnhover.add(f);
     */
    addUnHoverFunction(f2) {
      this.onUnhover.add(f2);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    this.onUnhover.remove(f);
     */
    removeUnHoverFunction(f2) {
      this.onUnhover.remove(f2);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    this.onClick.add(f);
     */
    addClickFunction(f2) {
      this.onClick.add(f2);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    component.onClick.remove(f);
     */
    removeClickFunction(f2) {
      this.onClick.remove(f2);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    component.onMove.add(f);
     */
    addMoveFunction(f2) {
      this.onMove.add(f2);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    component.onMove.remove(f);
     */
    removeMoveFunction(f2) {
      this.onMove.remove(f2);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    component.onDown.add(f);
     */
    addDownFunction(f2) {
      this.onDown.add(f2);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    component.onDown.remove(f);
     */
    removeDownFunction(f2) {
      this.onDown.remove(f2);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    component.onUp.add(f);
     */
    addUpFunction(f2) {
      this.onUp.add(f2);
    }
    /**
     * @deprecated Use the emitter instead.
     *
     * @example
     *    component.onUp.remove(f);
     */
    removeUpFunction(f2) {
      this.onUp.remove(f2);
    }
  };
  __publicField(CursorTarget, "TypeName", "cursor-target");
  __publicField(CursorTarget, "Properties", {});

  // node_modules/@wonderlandengine/components/dist/hit-test-location.js
  var __decorate16 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var HitTestLocation = class extends Component3 {
    tempScaling = new Float32Array(3);
    visible = false;
    xrHitTestSource = null;
    /** Reference space for creating the hit test when the session starts */
    xrReferenceSpace = null;
    /**
     * For maintaining backwards compatibility: Whether to scale the object to 0 and back.
     * @deprecated Use onHitLost and onHitFound instead.
     */
    scaleObject = true;
    /** Emits an event when the hit test switches from visible to invisible */
    onHitLost = new Emitter();
    /** Emits an event when the hit test switches from invisible to visible */
    onHitFound = new Emitter();
    onSessionStartCallback = null;
    onSessionEndCallback = null;
    start() {
      this.onSessionStartCallback = this.onXRSessionStart.bind(this);
      this.onSessionEndCallback = this.onXRSessionEnd.bind(this);
      if (this.scaleObject) {
        this.tempScaling.set(this.object.scalingLocal);
        this.object.scale([0, 0, 0]);
        this.onHitLost.add(() => {
          this.tempScaling.set(this.object.scalingLocal);
          this.object.scale([0, 0, 0]);
        });
        this.onHitFound.add(() => {
          this.object.scalingLocal.set(this.tempScaling);
          this.object.setDirty();
        });
      }
    }
    onActivate() {
      this.engine.onXRSessionStart.add(this.onSessionStartCallback);
      this.engine.onXRSessionEnd.add(this.onSessionEndCallback);
    }
    onDeactivate() {
      this.engine.onXRSessionStart.remove(this.onSessionStartCallback);
      this.engine.onXRSessionEnd.remove(this.onSessionEndCallback);
    }
    update() {
      const wasVisible = this.visible;
      if (this.xrHitTestSource) {
        const frame = this.engine.xrFrame;
        if (!frame)
          return;
        let hitTestResults = frame.getHitTestResults(this.xrHitTestSource);
        if (hitTestResults.length > 0) {
          let pose = hitTestResults[0].getPose(this.engine.xr.currentReferenceSpace);
          this.visible = !!pose;
          if (pose) {
            setXRRigidTransformLocal(this.object, pose.transform);
          }
        } else {
          this.visible = false;
        }
      }
      if (this.visible != wasVisible) {
        (this.visible ? this.onHitFound : this.onHitLost).notify(this);
      }
    }
    getHitTestResults(frame = this.engine.xr?.frame ?? null) {
      if (!frame)
        return [];
      if (!this.xrHitTestSource)
        return [];
      return frame.getHitTestResults(this.xrHitTestSource);
    }
    onXRSessionStart(session) {
      if (session.requestHitTestSource === void 0) {
        console.error("hit-test-location: hit test feature not available. Deactivating component.");
        this.active = false;
        return;
      }
      session.requestHitTestSource({
        space: this.xrReferenceSpace ?? this.engine.xr.referenceSpaceForType("viewer")
      }).then((hitTestSource) => {
        this.xrHitTestSource = hitTestSource;
      }).catch(console.error);
    }
    onXRSessionEnd() {
      if (!this.xrHitTestSource)
        return;
      this.xrHitTestSource.cancel();
      this.xrHitTestSource = null;
    }
  };
  __publicField(HitTestLocation, "TypeName", "hit-test-location");
  __decorate16([
    property.bool(true)
  ], HitTestLocation.prototype, "scaleObject", void 0);

  // node_modules/@wonderlandengine/components/dist/cursor.js
  var __decorate17 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var tempVec2 = new Float32Array(3);
  var ZERO = [0, 0, 0];
  var CursorTargetEmitters = class {
    /** Emitter for events when the target is hovered */
    onHover = new Emitter();
    /** Emitter for events when the target is unhovered */
    onUnhover = new Emitter();
    /** Emitter for events when the target is clicked */
    onClick = new Emitter();
    /** Emitter for events when the cursor moves on the target */
    onMove = new Emitter();
    /** Emitter for events when the user pressed the select button on the target */
    onDown = new Emitter();
    /** Emitter for events when the user unpressed the select button on the target */
    onUp = new Emitter();
  };
  var Cursor = class extends Component3 {
    static onRegister(engine) {
      engine.registerComponent(HitTestLocation);
    }
    _collisionMask = 0;
    _onDeactivateCallbacks = [];
    _input = null;
    _origin = new Float32Array(3);
    _cursorObjScale = new Float32Array(3);
    _direction = new Float32Array(3);
    _projectionMatrix = new Float32Array(16);
    _viewComponent = null;
    _isDown = false;
    _lastIsDown = false;
    _arTouchDown = false;
    _lastPointerPos = new Float32Array(2);
    _lastCursorPosOnTarget = new Float32Array(3);
    _hitTestLocation = null;
    _hitTestObject = null;
    _onSessionStartCallback = null;
    /**
     * Whether the cursor (and cursorObject) is visible, i.e. pointing at an object
     * that matches the collision group
     */
    visible = true;
    /** Currently hovered object */
    hoveringObject = null;
    /** CursorTarget component of the currently hovered object */
    hoveringObjectTarget = null;
    /** Whether the cursor is hovering reality via hit-test */
    hoveringReality = false;
    /**
     * Global target lets you receive global cursor events on any object.
     */
    globalTarget = new CursorTargetEmitters();
    /**
     * Hit test target lets you receive cursor events for "reality", if
     * `useWebXRHitTest` is set to `true`.
     *
     * @example
     * ```js
     * cursor.hitTestTarget.onClick.add((hit, cursor) => {
     *     // User clicked on reality
     * });
     * ```
     */
    hitTestTarget = new CursorTargetEmitters();
    /** World position of the cursor */
    cursorPos = new Float32Array(3);
    /** Collision group for the ray cast. Only objects in this group will be affected by this cursor. */
    collisionGroup = 1;
    /** (optional) Object that visualizes the cursor's ray. */
    cursorRayObject = null;
    /** Axis along which to scale the `cursorRayObject`. */
    cursorRayScalingAxis = 2;
    /** (optional) Object that visualizes the cursor's hit location. */
    cursorObject = null;
    /** Handedness for VR cursors to accept trigger events only from respective controller. */
    handedness = 0;
    /** Object that has an input component. */
    inputObject = null;
    /** Object that has a view component. */
    viewObject = null;
    /** Mode for raycasting, whether to use PhysX or simple collision components */
    rayCastMode = 0;
    /** Maximum distance for the cursor's ray cast. */
    maxDistance = 100;
    /** Whether to set the CSS style of the mouse cursor on desktop */
    styleCursor = true;
    /**
     * Use WebXR hit-test if available.
     *
     * Attaches a hit-test-location component to the cursorObject, which will be used
     * by the cursor to send events to the hitTestTarget with HitTestResult.
     */
    useWebXRHitTest = false;
    _onViewportResize = () => {
      if (!this._viewComponent)
        return;
      mat4_exports.invert(this._projectionMatrix, this._viewComponent.projectionMatrix);
    };
    start() {
      this._collisionMask = 1 << this.collisionGroup;
      if (this.handedness == 0) {
        const inputCompObj = this.inputObject || this.object;
        const inputComp = inputCompObj.getComponent(InputComponent);
        if (!inputComp) {
          console.warn("cursor component on object", this.object.name, 'was configured with handedness "input component", but object has no input component.');
        } else {
          this.handedness = inputComp.handedness || "none";
          this._input = inputComp;
        }
      } else {
        this.handedness = ["left", "right", "none"][this.handedness - 1];
      }
      const viewObject = this.viewObject || this.object;
      this._viewComponent = viewObject.getComponent(ViewComponent);
      if (this.useWebXRHitTest) {
        this._hitTestObject = this.engine.scene.addObject(this.object);
        this._hitTestLocation = this._hitTestObject.addComponent(HitTestLocation, {
          scaleObject: false
        }) ?? null;
      }
      this._onSessionStartCallback = this.setupVREvents.bind(this);
    }
    onActivate() {
      this.engine.onXRSessionStart.add(this._onSessionStartCallback);
      this.engine.onResize.add(this._onViewportResize);
      this._setCursorVisibility(true);
      if (this._viewComponent != null) {
        const canvas2 = this.engine.canvas;
        const onClick = this.onClick.bind(this);
        const onPointerMove = this.onPointerMove.bind(this);
        const onPointerDown = this.onPointerDown.bind(this);
        const onPointerUp = this.onPointerUp.bind(this);
        canvas2.addEventListener("click", onClick);
        canvas2.addEventListener("pointermove", onPointerMove);
        canvas2.addEventListener("pointerdown", onPointerDown);
        canvas2.addEventListener("pointerup", onPointerUp);
        this._onDeactivateCallbacks.push(() => {
          canvas2.removeEventListener("click", onClick);
          canvas2.removeEventListener("pointermove", onPointerMove);
          canvas2.removeEventListener("pointerdown", onPointerDown);
          canvas2.removeEventListener("pointerup", onPointerUp);
        });
      }
      this._onViewportResize();
    }
    _setCursorRayTransform(hitPosition) {
      if (!this.cursorRayObject)
        return;
      const dist3 = vec3_exports.dist(this._origin, hitPosition);
      this.cursorRayObject.setPositionLocal([0, 0, -dist3 / 2]);
      if (this.cursorRayScalingAxis != 4) {
        tempVec2.fill(1);
        tempVec2[this.cursorRayScalingAxis] = dist3 / 2;
        this.cursorRayObject.setScalingLocal(tempVec2);
      }
    }
    _setCursorVisibility(visible) {
      if (this.visible == visible)
        return;
      this.visible = visible;
      if (!this.cursorObject)
        return;
      if (visible) {
        this.cursorObject.setScalingWorld(this._cursorObjScale);
      } else {
        this.cursorObject.getScalingWorld(this._cursorObjScale);
        this.cursorObject.scaleLocal([0, 0, 0]);
      }
    }
    update() {
      if (this.engine.xr && this._arTouchDown && this._input && this.engine.xr.session.inputSources[0].handedness === "none" && this.engine.xr.session.inputSources[0].gamepad) {
        const p2 = this.engine.xr.session.inputSources[0].gamepad.axes;
        this._direction[0] = p2[0];
        this._direction[1] = -p2[1];
        this._direction[2] = -1;
        this.applyTransformAndProjectDirection();
      } else if (this.engine.xr && this._input && this._input.xrInputSource) {
        this._direction[0] = 0;
        this._direction[1] = 0;
        this._direction[2] = -1;
        this.applyTransformToDirection();
      } else if (this._viewComponent) {
        this.updateDirection();
      }
      this.rayCast(null, this.engine.xr?.frame);
      if (this.cursorObject) {
        if (this.hoveringObject && (this.cursorPos[0] != 0 || this.cursorPos[1] != 0 || this.cursorPos[2] != 0)) {
          this._setCursorVisibility(true);
          this.cursorObject.setPositionWorld(this.cursorPos);
          this._setCursorRayTransform(this.cursorPos);
        } else {
          this._setCursorVisibility(false);
        }
      }
    }
    /* Returns the hovered cursor target, if available */
    notify(event, originalEvent) {
      const target = this.hoveringObject;
      if (target) {
        const cursorTarget = this.hoveringObjectTarget;
        if (cursorTarget)
          cursorTarget[event].notify(target, this, originalEvent ?? void 0);
        this.globalTarget[event].notify(target, this, originalEvent ?? void 0);
      }
    }
    hoverBehaviour(rayHit, hitTestResult, doClick, originalEvent) {
      const hit = !this.hoveringReality && rayHit.hitCount > 0 ? rayHit.objects[0] : null;
      if (hit) {
        if (!this.hoveringObject || !this.hoveringObject.equals(hit)) {
          if (this.hoveringObject) {
            this.notify("onUnhover", originalEvent);
          }
          this.hoveringObject = hit;
          this.hoveringObjectTarget = this.hoveringObject.getComponent(CursorTarget);
          if (this.styleCursor)
            this.engine.canvas.style.cursor = "pointer";
          this.notify("onHover", originalEvent);
        }
      } else if (this.hoveringObject) {
        this.notify("onUnhover", originalEvent);
        this.hoveringObject = null;
        this.hoveringObjectTarget = null;
        if (this.styleCursor)
          this.engine.canvas.style.cursor = "default";
      }
      if (this.hoveringObject) {
        if (this._isDown !== this._lastIsDown) {
          this.notify(this._isDown ? "onDown" : "onUp", originalEvent);
        }
        if (doClick)
          this.notify("onClick", originalEvent);
      } else if (this.hoveringReality) {
        if (this._isDown !== this._lastIsDown) {
          (this._isDown ? this.hitTestTarget.onDown : this.hitTestTarget.onUp).notify(hitTestResult, this, originalEvent ?? void 0);
        }
        if (doClick)
          this.hitTestTarget.onClick.notify(hitTestResult, this, originalEvent ?? void 0);
      }
      if (hit) {
        if (this.hoveringObject) {
          this.hoveringObject.transformPointInverseWorld(tempVec2, this.cursorPos);
        } else {
          tempVec2.set(this.cursorPos);
        }
        if (!vec3_exports.equals(this._lastCursorPosOnTarget, tempVec2)) {
          this.notify("onMove", originalEvent);
          this._lastCursorPosOnTarget.set(tempVec2);
        }
      } else if (this.hoveringReality) {
        if (!vec3_exports.equals(this._lastCursorPosOnTarget, this.cursorPos)) {
          this.hitTestTarget.onMove.notify(hitTestResult, this, originalEvent ?? void 0);
          this._lastCursorPosOnTarget.set(this.cursorPos);
        }
      } else {
        this._lastCursorPosOnTarget.set(this.cursorPos);
      }
      this._lastIsDown = this._isDown;
    }
    /**
     * Setup event listeners on session object
     * @param s WebXR session
     *
     * Sets up 'select' and 'end' events.
     */
    setupVREvents(s) {
      if (!s)
        console.error("setupVREvents called without a valid session");
      if (!this.active)
        return;
      const onSelect = this.onSelect.bind(this);
      s.addEventListener("select", onSelect);
      const onSelectStart = this.onSelectStart.bind(this);
      s.addEventListener("selectstart", onSelectStart);
      const onSelectEnd = this.onSelectEnd.bind(this);
      s.addEventListener("selectend", onSelectEnd);
      this._onDeactivateCallbacks.push(() => {
        if (!this.engine.xr)
          return;
        s.removeEventListener("select", onSelect);
        s.removeEventListener("selectstart", onSelectStart);
        s.removeEventListener("selectend", onSelectEnd);
      });
      this._onViewportResize();
    }
    onDeactivate() {
      this.engine.onXRSessionStart.remove(this._onSessionStartCallback);
      this.engine.onResize.remove(this._onViewportResize);
      this._setCursorVisibility(false);
      if (this.hoveringObject)
        this.notify("onUnhover", null);
      if (this.cursorRayObject)
        this.cursorRayObject.setScalingLocal(ZERO);
      for (const f2 of this._onDeactivateCallbacks)
        f2();
      this._onDeactivateCallbacks.length = 0;
    }
    onDestroy() {
      this._hitTestObject?.destroy();
    }
    /** 'select' event listener */
    onSelect(e2) {
      if (e2.inputSource.handedness != this.handedness)
        return;
      this.rayCast(e2, e2.frame, true);
    }
    /** 'selectstart' event listener */
    onSelectStart(e2) {
      this._arTouchDown = true;
      if (e2.inputSource.handedness == this.handedness) {
        this._isDown = true;
        this.rayCast(e2, e2.frame);
      }
    }
    /** 'selectend' event listener */
    onSelectEnd(e2) {
      this._arTouchDown = false;
      if (e2.inputSource.handedness == this.handedness) {
        this._isDown = false;
        this.rayCast(e2, e2.frame);
      }
    }
    /** 'pointermove' event listener */
    onPointerMove(e2) {
      if (!e2.isPrimary)
        return;
      this.updateMousePos(e2);
      this.rayCast(e2, null);
    }
    /** 'click' event listener */
    onClick(e2) {
      this.updateMousePos(e2);
      this.rayCast(e2, null, true);
    }
    /** 'pointerdown' event listener */
    onPointerDown(e2) {
      if (!e2.isPrimary || e2.button !== 0)
        return;
      this.updateMousePos(e2);
      this._isDown = true;
      this.rayCast(e2);
    }
    /** 'pointerup' event listener */
    onPointerUp(e2) {
      if (!e2.isPrimary || e2.button !== 0)
        return;
      this.updateMousePos(e2);
      this._isDown = false;
      this.rayCast(e2);
    }
    /**
     * Update mouse position in non-VR mode and raycast for new position
     * @returns @ref RayHit for new position.
     */
    updateMousePos(e2) {
      this._lastPointerPos[0] = e2.clientX;
      this._lastPointerPos[1] = e2.clientY;
      this.updateDirection();
    }
    updateDirection() {
      const bounds = this.engine.canvas.getBoundingClientRect();
      const left = this._lastPointerPos[0] / bounds.width;
      const top = this._lastPointerPos[1] / bounds.height;
      this._direction[0] = left * 2 - 1;
      this._direction[1] = -top * 2 + 1;
      this._direction[2] = -1;
      this.applyTransformAndProjectDirection();
    }
    applyTransformAndProjectDirection() {
      vec3_exports.transformMat4(this._direction, this._direction, this._projectionMatrix);
      vec3_exports.normalize(this._direction, this._direction);
      this.applyTransformToDirection();
    }
    applyTransformToDirection() {
      this.object.transformVectorWorld(this._direction, this._direction);
      this.object.getPositionWorld(this._origin);
    }
    rayCast(originalEvent, frame = null, doClick = false) {
      const rayHit = this.rayCastMode == 0 ? this.engine.scene.rayCast(this._origin, this._direction, this._collisionMask) : this.engine.physics.rayCast(this._origin, this._direction, this._collisionMask, this.maxDistance);
      let hitResultDistance = Infinity;
      let hitTestResult = null;
      if (this._hitTestLocation?.visible) {
        this._hitTestObject.getPositionWorld(this.cursorPos);
        hitResultDistance = vec3_exports.distance(this.object.getPositionWorld(tempVec2), this.cursorPos);
        hitTestResult = this._hitTestLocation?.getHitTestResults(frame)[0];
      }
      let hoveringReality = false;
      if (rayHit.hitCount > 0) {
        const d2 = rayHit.distances[0];
        if (hitResultDistance >= d2) {
          this.cursorPos.set(rayHit.locations[0]);
        } else {
          hoveringReality = true;
        }
      } else if (hitResultDistance < Infinity) {
      } else {
        this.cursorPos.fill(0);
      }
      if (hoveringReality && !this.hoveringReality) {
        this.hitTestTarget.onHover.notify(hitTestResult, this);
      } else if (!hoveringReality && this.hoveringReality) {
        this.hitTestTarget.onUnhover.notify(hitTestResult, this);
      }
      this.hoveringReality = hoveringReality;
      this.hoverBehaviour(rayHit, hitTestResult, doClick, originalEvent);
      return rayHit;
    }
  };
  __publicField(Cursor, "TypeName", "cursor");
  /* Dependencies is deprecated, but we keep it here for compatibility
   * with 1.0.0-rc2 until 1.0.0 is released */
  __publicField(Cursor, "Dependencies", [HitTestLocation]);
  __decorate17([
    property.int(1)
  ], Cursor.prototype, "collisionGroup", void 0);
  __decorate17([
    property.object()
  ], Cursor.prototype, "cursorRayObject", void 0);
  __decorate17([
    property.enum(["x", "y", "z", "none"], "z")
  ], Cursor.prototype, "cursorRayScalingAxis", void 0);
  __decorate17([
    property.object()
  ], Cursor.prototype, "cursorObject", void 0);
  __decorate17([
    property.enum(["input component", "left", "right", "none"], "input component")
  ], Cursor.prototype, "handedness", void 0);
  __decorate17([
    property.object()
  ], Cursor.prototype, "inputObject", void 0);
  __decorate17([
    property.object()
  ], Cursor.prototype, "viewObject", void 0);
  __decorate17([
    property.enum(["collision", "physx"], "collision")
  ], Cursor.prototype, "rayCastMode", void 0);
  __decorate17([
    property.float(100)
  ], Cursor.prototype, "maxDistance", void 0);
  __decorate17([
    property.bool(true)
  ], Cursor.prototype, "styleCursor", void 0);
  __decorate17([
    property.bool(false)
  ], Cursor.prototype, "useWebXRHitTest", void 0);

  // node_modules/@wonderlandengine/components/dist/debug-object.js
  var __decorate18 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var DebugObject = class extends Component3 {
    /** A second object to print the name of */
    obj = null;
    start() {
      let origin = new Float32Array(3);
      quat2_exports.getTranslation(origin, this.object.transformWorld);
      console.log("Debug object:", this.object.name);
      console.log("Other object:", this.obj?.name);
      console.log("	translation", origin);
      console.log("	transformWorld", this.object.transformWorld);
      console.log("	transformLocal", this.object.transformLocal);
    }
  };
  __publicField(DebugObject, "TypeName", "debug-object");
  __decorate18([
    property.object()
  ], DebugObject.prototype, "obj", void 0);

  // node_modules/@wonderlandengine/components/dist/device-orientation-look.js
  function quatFromEulerYXZDeg(out, x2, y2, z) {
    const halfToRad = 0.5 * Math.PI / 180;
    x2 *= halfToRad;
    y2 *= halfToRad;
    z *= halfToRad;
    const c1 = Math.cos(x2);
    const c2 = Math.cos(y2);
    const c3 = Math.cos(z);
    const s1 = Math.sin(x2);
    const s2 = Math.sin(y2);
    const s3 = Math.sin(z);
    out[0] = s1 * c2 * c3 + c1 * s2 * s3;
    out[1] = c1 * s2 * c3 - s1 * c2 * s3;
    out[2] = c1 * c2 * s3 - s1 * s2 * c3;
    out[3] = c1 * c2 * c3 + s1 * s2 * s3;
  }
  var DeviceOrientationLook = class extends Component3 {
    rotationX = 0;
    rotationY = 0;
    lastClientX = -1;
    lastClientY = -1;
    /* Initialize device orientation with Identity Quaternion */
    deviceOrientation = [0, 0, 0, 1];
    screenOrientation = 0;
    _origin = [0, 0, 0];
    onActivate() {
      this.screenOrientation = window.innerHeight > window.innerWidth ? 0 : 90;
      window.addEventListener("deviceorientation", this.onDeviceOrientation);
      window.addEventListener("orientationchange", this.onOrientationChange, false);
    }
    onDeactivate() {
      window.removeEventListener("deviceorientation", this.onDeviceOrientation);
      window.removeEventListener("orientationchange", this.onOrientationChange);
    }
    update() {
      if (this.engine.xr)
        return;
      this.object.getPositionLocal(this._origin);
      this.object.resetTransform();
      if (this.screenOrientation != 0) {
        this.object.rotateAxisAngleDegLocal([0, 0, -1], this.screenOrientation);
      }
      this.object.rotateLocal([-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)]);
      this.object.rotateLocal(this.deviceOrientation);
      this.object.translateLocal(this._origin);
    }
    onDeviceOrientation = (e2) => {
      let alpha = e2.alpha ?? 0;
      let beta = e2.beta ?? 0;
      let gamma = e2.gamma ?? 0;
      quatFromEulerYXZDeg(this.deviceOrientation, beta, alpha, -gamma);
    };
    onOrientationChange = () => {
      this.screenOrientation = window.screen?.orientation.angle ?? window.orientation ?? 0;
    };
  };
  __publicField(DeviceOrientationLook, "TypeName", "device-orientation-look");
  __publicField(DeviceOrientationLook, "Properties", {});

  // node_modules/@wonderlandengine/components/dist/finger-cursor.js
  var FingerCursor = class extends Component3 {
    lastTarget = null;
    tip;
    start() {
      const collisionComponent = this.object.getComponent(CollisionComponent);
      if (!collisionComponent) {
        throw new Error(`Finger-cursor component on object '${this.object.name}' requires a collision component to work properly.`);
      }
      this.tip = collisionComponent;
    }
    update() {
      const overlaps = this.tip.queryOverlaps();
      let overlapFound = null;
      for (let i2 = 0; i2 < overlaps.length; ++i2) {
        const o2 = overlaps[i2].object;
        const target = o2.getComponent(CursorTarget);
        if (target) {
          if (!target.equals(this.lastTarget)) {
            target.onHover.notify(o2, this);
            target.onClick.notify(o2, this);
          }
          overlapFound = target;
          break;
        }
      }
      if (!overlapFound) {
        if (this.lastTarget)
          this.lastTarget.onUnhover.notify(this.lastTarget.object, this);
        this.lastTarget = null;
        return;
      } else {
        this.lastTarget = overlapFound;
      }
    }
  };
  __publicField(FingerCursor, "TypeName", "finger-cursor");

  // node_modules/@wonderlandengine/components/dist/fixed-foveation.js
  var __decorate19 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var FixedFoveation = class extends Component3 {
    /** Amount to apply from 0 (none) to 1 (full) */
    fixedFoveation;
    onActivate() {
      this.engine.onXRSessionStart.add(this.setFixedFoveation);
    }
    onDeactivate() {
      this.engine.onXRSessionStart.remove(this.setFixedFoveation);
    }
    setFixedFoveation = () => {
      this.engine.xr.baseLayer.fixedFoveation = this.fixedFoveation;
    };
  };
  __publicField(FixedFoveation, "TypeName", "fixed-foveation");
  __decorate19([
    property.float(0.5)
  ], FixedFoveation.prototype, "fixedFoveation", void 0);

  // node_modules/@wonderlandengine/components/dist/hand-tracking.js
  var __decorate20 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var ORDERED_JOINTS = [
    "wrist",
    "thumb-metacarpal",
    "thumb-phalanx-proximal",
    "thumb-phalanx-distal",
    "thumb-tip",
    "index-finger-metacarpal",
    "index-finger-phalanx-proximal",
    "index-finger-phalanx-intermediate",
    "index-finger-phalanx-distal",
    "index-finger-tip",
    "middle-finger-metacarpal",
    "middle-finger-phalanx-proximal",
    "middle-finger-phalanx-intermediate",
    "middle-finger-phalanx-distal",
    "middle-finger-tip",
    "ring-finger-metacarpal",
    "ring-finger-phalanx-proximal",
    "ring-finger-phalanx-intermediate",
    "ring-finger-phalanx-distal",
    "ring-finger-tip",
    "pinky-finger-metacarpal",
    "pinky-finger-phalanx-proximal",
    "pinky-finger-phalanx-intermediate",
    "pinky-finger-phalanx-distal",
    "pinky-finger-tip"
  ];
  var invTranslation = vec3_exports.create();
  var invRotation = quat_exports.create();
  var tempVec0 = vec3_exports.create();
  var tempVec1 = vec3_exports.create();
  var HandTracking = class extends Component3 {
    /** Handedness determining whether to receive tracking input from right or left hand */
    handedness = 0;
    /** (optional) Mesh to use to visualize joints */
    jointMesh = null;
    /** Material to use for display. Applied to either the spawned skinned mesh or the joint spheres. */
    jointMaterial = null;
    /** (optional) Skin to apply tracked joint poses to. If not present,
     * joint spheres will be used for display instead. */
    handSkin = null;
    /** Deactivate children if no pose was tracked */
    deactivateChildrenWithoutPose = true;
    /** Controller objects to activate including children if no pose is available */
    controllerToDeactivate = null;
    init() {
      this.handedness = ["left", "right"][this.handedness];
    }
    joints = {};
    session = null;
    /* Whether last update had a hand pose */
    hasPose = false;
    _childrenActive = true;
    start() {
      if (!("XRHand" in window)) {
        console.warn("WebXR Hand Tracking not supported by this browser.");
        this.active = false;
        return;
      }
      if (this.handSkin) {
        const skin = this.handSkin;
        const jointIds = skin.jointIds;
        this.joints[ORDERED_JOINTS[0]] = this.engine.wrapObject(jointIds[0]);
        for (let j2 = 0; j2 < jointIds.length; ++j2) {
          const joint = this.engine.wrapObject(jointIds[j2]);
          this.joints[joint.name] = joint;
        }
        return;
      }
      const jointObjects = this.engine.scene.addObjects(ORDERED_JOINTS.length, this.object, ORDERED_JOINTS.length);
      for (let j2 = 0; j2 < ORDERED_JOINTS.length; ++j2) {
        const joint = jointObjects[j2];
        joint.addComponent(MeshComponent, {
          mesh: this.jointMesh,
          material: this.jointMaterial
        });
        this.joints[ORDERED_JOINTS[j2]] = joint;
        joint.name = ORDERED_JOINTS[j2];
      }
    }
    update(dt) {
      if (!this.engine.xr)
        return;
      this.hasPose = false;
      if (this.engine.xr.session.inputSources) {
        for (let i2 = 0; i2 < this.engine.xr.session.inputSources.length; ++i2) {
          const inputSource = this.engine.xr.session.inputSources[i2];
          if (!inputSource?.hand || inputSource?.handedness != this.handedness)
            continue;
          const wristSpace = inputSource.hand.get("wrist");
          if (wristSpace) {
            const p2 = this.engine.xr.frame.getJointPose(wristSpace, this.engine.xr.currentReferenceSpace);
            if (p2) {
              setXRRigidTransformLocal(this.object, p2.transform);
            }
          }
          this.object.getRotationLocal(invRotation);
          quat_exports.conjugate(invRotation, invRotation);
          this.object.getPositionLocal(invTranslation);
          this.joints["wrist"].resetTransform();
          for (let j2 = 0; j2 < ORDERED_JOINTS.length; ++j2) {
            const jointName = ORDERED_JOINTS[j2];
            const joint = this.joints[jointName];
            if (!joint)
              continue;
            let jointPose = null;
            const jointSpace = inputSource.hand.get(jointName);
            if (jointSpace) {
              jointPose = this.engine.xr.frame.getJointPose(jointSpace, this.engine.xr.currentReferenceSpace);
            }
            if (jointPose) {
              this.hasPose = true;
              joint.resetPositionRotation();
              joint.translateLocal([
                jointPose.transform.position.x - invTranslation[0],
                jointPose.transform.position.y - invTranslation[1],
                jointPose.transform.position.z - invTranslation[2]
              ]);
              joint.rotateLocal(invRotation);
              joint.rotateObject([
                jointPose.transform.orientation.x,
                jointPose.transform.orientation.y,
                jointPose.transform.orientation.z,
                jointPose.transform.orientation.w
              ]);
              if (!this.handSkin) {
                const r2 = jointPose.radius || 7e-3;
                joint.setScalingLocal([r2, r2, r2]);
              }
            }
          }
        }
      }
      if (!this.hasPose && this._childrenActive) {
        this._childrenActive = false;
        if (this.deactivateChildrenWithoutPose) {
          this.setChildrenActive(false);
        }
        if (this.controllerToDeactivate) {
          this.controllerToDeactivate.active = true;
          this.setChildrenActive(true, this.controllerToDeactivate);
        }
      } else if (this.hasPose && !this._childrenActive) {
        this._childrenActive = true;
        if (this.deactivateChildrenWithoutPose) {
          this.setChildrenActive(true);
        }
        if (this.controllerToDeactivate) {
          this.controllerToDeactivate.active = false;
          this.setChildrenActive(false, this.controllerToDeactivate);
        }
      }
    }
    setChildrenActive(active, object) {
      object = object || this.object;
      const children = object.children;
      for (const o2 of children) {
        o2.active = active;
        this.setChildrenActive(active, o2);
      }
    }
    isGrabbing() {
      this.joints["index-finger-tip"].getPositionLocal(tempVec0);
      this.joints["thumb-tip"].getPositionLocal(tempVec1);
      return vec3_exports.sqrDist(tempVec0, tempVec1) < 1e-3;
    }
  };
  __publicField(HandTracking, "TypeName", "hand-tracking");
  __decorate20([
    property.enum(["left", "right"])
  ], HandTracking.prototype, "handedness", void 0);
  __decorate20([
    property.mesh()
  ], HandTracking.prototype, "jointMesh", void 0);
  __decorate20([
    property.material()
  ], HandTracking.prototype, "jointMaterial", void 0);
  __decorate20([
    property.skin()
  ], HandTracking.prototype, "handSkin", void 0);
  __decorate20([
    property.bool(true)
  ], HandTracking.prototype, "deactivateChildrenWithoutPose", void 0);
  __decorate20([
    property.object()
  ], HandTracking.prototype, "controllerToDeactivate", void 0);

  // node_modules/@wonderlandengine/spatial-audio/dist/index.js
  var dist_exports2 = {};
  __export(dist_exports2, {
    AudioChannel: () => AudioChannel,
    AudioListener: () => AudioListener,
    AudioManager: () => AudioManager,
    AudioSource: () => AudioSource,
    DEF_PLAYER_COUNT: () => DEF_PLAYER_COUNT,
    EmptyAudioManager: () => EmptyAudioManager,
    PanningType: () => PanningType,
    PlayState: () => PlayState,
    globalAudioManager: () => globalAudioManager,
    loadAudio: () => loadAudio
  });

  // node_modules/@wonderlandengine/spatial-audio/dist/audio-listener.js
  var SAMPLE_RATE = 48e3;
  var FADE_DURATION = 5 / 1e3;
  var tempVec4 = new Float32Array(3);
  var tempVec22 = new Float32Array(3);
  var _audioContext = null;
  if (window.AudioContext !== void 0) {
    _audioContext = new AudioContext({
      latencyHint: "interactive",
      sampleRate: SAMPLE_RATE
    });
  }
  async function _unlockAudioContext() {
    return new Promise((resolve) => {
      const unlockHandler = () => {
        _audioContext.resume().then(() => {
          window.removeEventListener("click", unlockHandler);
          window.removeEventListener("touch", unlockHandler);
          window.removeEventListener("keydown", unlockHandler);
          window.removeEventListener("mousedown", unlockHandler);
          resolve();
        });
      };
      window.addEventListener("click", unlockHandler);
      window.addEventListener("touch", unlockHandler);
      window.addEventListener("keydown", unlockHandler);
      window.addEventListener("mousedown", unlockHandler);
    });
  }
  var AudioListener = class extends Component3 {
    /**
     * The WebAudio listener instance associated with this component.
     */
    listener = _audioContext.listener;
    /**
     * The time in which the last position update will be done.
     */
    time = 0;
    start() {
      if ("positionX" in this.listener) {
        this.update = this._updateRecommended.bind(this);
      } else {
        this.update = this._updateDeprecated.bind(this);
      }
    }
    _updateDeprecated() {
      this.object.getPositionWorld(tempVec4);
      this.listener.setPosition(tempVec4[0], tempVec4[2], -tempVec4[1]);
      this.object.getForwardWorld(tempVec4);
      this.object.getUpWorld(tempVec22);
      this.listener.setOrientation(tempVec4[0], tempVec4[2], -tempVec4[1], tempVec22[0], tempVec22[2], -tempVec22[1]);
    }
    _updateRecommended() {
      this.time = _audioContext.currentTime + FADE_DURATION;
      this.object.getPositionWorld(tempVec4);
      this.listener.positionX.linearRampToValueAtTime(tempVec4[0], this.time);
      this.listener.positionY.linearRampToValueAtTime(tempVec4[2], this.time);
      this.listener.positionZ.linearRampToValueAtTime(-tempVec4[1], this.time);
      this.object.getForwardWorld(tempVec4);
      this.listener.forwardX.linearRampToValueAtTime(tempVec4[0], this.time);
      this.listener.forwardY.linearRampToValueAtTime(tempVec4[2], this.time);
      this.listener.forwardZ.linearRampToValueAtTime(-tempVec4[1], this.time);
      this.object.getUpWorld(tempVec4);
      this.listener.upX.linearRampToValueAtTime(tempVec4[0], this.time);
      this.listener.upY.linearRampToValueAtTime(tempVec4[2], this.time);
      this.listener.upZ.linearRampToValueAtTime(-tempVec4[1], this.time);
    }
  };
  __publicField(AudioListener, "TypeName", "audio-listener");
  __publicField(AudioListener, "Properties", {});

  // node_modules/@wonderlandengine/spatial-audio/dist/audio-players.js
  var MIN_RAMP_TIME = 5 / 1e3;
  var MIN_VOLUME = 1e-3;
  var DEF_VOL = 1;
  var DEFAULT_PANNER_CONFIG = {
    coneInnerAngle: 360,
    coneOuterAngle: 0,
    coneOuterGain: 0,
    distanceModel: "exponential",
    maxDistance: 1e4,
    refDistance: 1,
    rolloffFactor: 1,
    panningModel: "HRTF",
    positionX: 0,
    positionY: 0,
    positionZ: 1,
    orientationX: 0,
    orientationY: 0,
    orientationZ: 1
  };
  var BufferPlayer = class {
    playId = -1;
    buffer = _audioContext.createBuffer(1, _audioContext.sampleRate, _audioContext.sampleRate);
    looping = false;
    position;
    priority = false;
    playOffset = 0;
    channel = AudioChannel.Sfx;
    volume = DEF_VOL;
    oneShot = false;
    _gainNode = new GainNode(_audioContext);
    _pannerNode = new PannerNode(_audioContext, DEFAULT_PANNER_CONFIG);
    _audioNode = new AudioBufferSourceNode(_audioContext);
    _pannerOptions = DEFAULT_PANNER_CONFIG;
    _playState = PlayState.Stopped;
    _timeStamp = 0;
    _audioManager;
    /**
     * Constructs a BufferPlayer.
     *
     * @warning This is for internal use only. BufferPlayer's should only be created and used inside the AudioManager.
     * @param audioManager Manager that manages this player.
     */
    constructor(audioManager) {
      this._audioManager = audioManager;
    }
    play() {
      if (this._playState === PlayState.Playing) {
        this.stop();
      }
      switch (this.channel) {
        case AudioChannel.Music:
          this._gainNode.connect(this._audioManager["_musicGain"]);
          break;
        case AudioChannel.Master:
          this._gainNode.connect(this._audioManager["_masterGain"]);
          break;
        default:
          this._gainNode.connect(this._audioManager["_sfxGain"]);
      }
      this._gainNode.gain.value = this.volume;
      this._audioNode.buffer = this.buffer;
      this._audioNode.loop = this.looping;
      if (this.position) {
        this._pannerOptions.positionX = this.position[0];
        this._pannerOptions.positionY = this.position[2];
        this._pannerOptions.positionZ = -this.position[1];
        this._pannerNode = new PannerNode(_audioContext, this._pannerOptions);
        this._audioNode.connect(this._pannerNode).connect(this._gainNode);
      } else {
        this._audioNode.connect(this._gainNode);
      }
      this._audioNode.start(0, this.playOffset);
      this._timeStamp = _audioContext.currentTime - this.playOffset;
      this._audioNode.onended = () => this.stop();
      this._playState = PlayState.Playing;
      this.emitState();
    }
    emitState() {
      this._audioManager.emitter.notify({ id: this.playId, state: this._playState });
    }
    /**
     * Stops current playback and sends notification on the audio managers emitter.
     */
    stop() {
      if (this._playState === PlayState.Stopped)
        return;
      this._resetWebAudioNodes();
      if (this.priority) {
        this._audioManager._returnPriorityPlayer(this);
      }
      this._playState = PlayState.Stopped;
      this.emitState();
    }
    pause() {
      if (this._playState !== PlayState.Playing)
        return;
      this.playOffset = (_audioContext.currentTime - this._timeStamp) % this.buffer.duration;
      this._resetWebAudioNodes();
      this._playState = PlayState.Paused;
      this.emitState();
    }
    resume() {
      if (this._playState !== PlayState.Paused)
        return;
      this.play();
    }
    _resetWebAudioNodes() {
      this._audioNode.onended = null;
      this._audioNode.stop();
      this._audioNode.disconnect();
      this._pannerNode.disconnect();
      this._gainNode.disconnect();
      this._audioNode = new AudioBufferSourceNode(_audioContext);
    }
  };

  // node_modules/@wonderlandengine/spatial-audio/dist/audio-manager.js
  var AudioChannel;
  (function(AudioChannel2) {
    AudioChannel2[AudioChannel2["Sfx"] = 0] = "Sfx";
    AudioChannel2[AudioChannel2["Music"] = 1] = "Music";
    AudioChannel2[AudioChannel2["Master"] = 2] = "Master";
  })(AudioChannel || (AudioChannel = {}));
  var PlayState;
  (function(PlayState2) {
    PlayState2[PlayState2["Ready"] = 0] = "Ready";
    PlayState2[PlayState2["Playing"] = 1] = "Playing";
    PlayState2[PlayState2["Stopped"] = 2] = "Stopped";
    PlayState2[PlayState2["Paused"] = 3] = "Paused";
  })(PlayState || (PlayState = {}));
  var DEF_PLAYER_COUNT = 32;
  var SHIFT_AMOUNT = 16;
  var MAX_NUMBER_OF_INSTANCES = (1 << SHIFT_AMOUNT) - 1;
  var AudioManager = class {
    /** The emitter will notify all listeners about the PlayState of a unique ID.
     *
     * @remarks
     * - READY will be emitted if all sources of a given source ID have loaded.
     * - PLAYING / STOPPED / PAUSED are only emitted for play IDs that are returned by the play() method.
     * - If you want to check the status for a source ID, convert the play ID of the message using the
     *   getSourceIdFromPlayId() method.
     *
     * @see getSourceIdFromPlayId
     * @example
     * ```js
     * const music = audioManager.play(Sounds.Music);
     * audioManager.emitter.add((msg) => {
     *    if (msg.id === music) {
     *          console.log(msg.state);
     *    }
     * });
     * ```
     */
    emitter = new Emitter();
    /**
     * Sets the random function the manager will use for selecting buffers.
     *
     * @remarks Default random function is Math.random()
     * @param func Function that should be used for select the buffer.
     */
    randomBufferSelectFunction = Math.random;
    /* Cache for decoded audio buffers */
    _bufferCache = [];
    /* Simple, fast cache for players */
    _playerCache = [];
    _playerCacheIndex = 0;
    _amountOfFreePlayers = DEF_PLAYER_COUNT;
    /* Counts how many times a sourceId has played. Resets to 0 after {@link MAX_NUMBER_OF_INSTANCES }. */
    _instanceCounter = [];
    _masterGain;
    _musicGain;
    _sfxGain;
    _unlocked = false;
    _autoplayStorage = [];
    /**
     * Constructs a AudioManager.
     *
     * Uses the default amount of players.
     * @see DEF_PLAYER_COUNT
     * @example
     * ```js
     * // AudioManager can't be constructed in a non-browser environment!
     * export const am = window.AudioContext ? new AudioManager() : null!;
     * ```
     */
    constructor() {
      this._unlockAudioContext();
      this._sfxGain = new GainNode(_audioContext);
      this._masterGain = new GainNode(_audioContext);
      this._musicGain = new GainNode(_audioContext);
      this._sfxGain.connect(this._masterGain);
      this._musicGain.connect(this._masterGain);
      this._masterGain.connect(_audioContext.destination);
      for (let i2 = 0; i2 < DEF_PLAYER_COUNT; i2++) {
        this._playerCache.push(new BufferPlayer(this));
      }
    }
    async load(path, id) {
      if (id < 0) {
        console.error("audio-manager: Negative IDs are not valid! Skipping ${path}.");
        return;
      }
      const paths = Array.isArray(path) ? path : [path];
      if (!this._bufferCache[id]) {
        this._bufferCache[id] = [];
      }
      this._instanceCounter[id] = -1;
      for (let i2 = 0; i2 < paths.length; i2++) {
        const response = await fetch(paths[i2]);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await _audioContext.decodeAudioData(arrayBuffer);
        this._bufferCache[id].push(audioBuffer);
      }
      this._instanceCounter[id] = 0;
      this.emitter.notify({ id, state: PlayState.Ready });
    }
    async loadBatch(...pair) {
      return Promise.all(pair.map((p2) => this.load(p2[0], p2[1])));
    }
    play(id, config) {
      if (this._instanceCounter[id] == -1) {
        console.warn(`audio-manager: Tried to play audio that is still decoding: ${id}`);
        return -1;
      }
      const bufferList = this._bufferCache[id];
      if (!bufferList) {
        console.error(`audio-manager: No audio source is associated with identifier: ${id}`);
        return -1;
      }
      if (!this._unlocked) {
        return -1;
      }
      const player = this._getAvailablePlayer();
      if (!player) {
        console.warn(`audio-manager: All players are busy and no low priority player could be found to free up to play ${id}.`);
        return -1;
      }
      const unique_id = this._generateUniqueId(id);
      if (config?.priority) {
        this._amountOfFreePlayers--;
        let index = this._playerCache.indexOf(player);
        this._playerCache.splice(index, 1);
        this._playerCache.push(player);
        player.priority = true;
      } else {
        player.priority = false;
      }
      player.playId = unique_id;
      player.buffer = this._selectRandomBuffer(bufferList);
      player.looping = config?.loop ?? false;
      player.position = config?.position;
      player.playOffset = config?.playOffset ?? 0;
      player.channel = config?.channel ?? AudioChannel.Sfx;
      player.volume = config?.volume ?? DEF_VOL;
      player.play();
      return unique_id;
    }
    _playWithUniqueId(uniqueId, config) {
      const id = this.getSourceIdFromPlayId(uniqueId);
      const bufferList = this._bufferCache[id];
      if (!bufferList) {
        console.error(`audio-manager: No audio source is associated with identifier: ${id}`);
        return;
      }
      const player = this._getAvailablePlayer();
      if (!player) {
        console.warn(`audio-manager: All players are busy and no low priority player could be found to free up.`);
        return;
      }
      if (config?.priority) {
        this._amountOfFreePlayers--;
        let index = this._playerCache.indexOf(player);
        this._playerCache.splice(index, 1);
        this._playerCache.push(player);
        player.priority = true;
      } else {
        player.priority = false;
      }
      player.playId = uniqueId;
      player.buffer = this._selectRandomBuffer(bufferList);
      player.looping = config?.loop ?? false;
      player.oneShot = config?.oneShot ?? false;
      player.position = config?.position;
      player.playOffset = config?.playOffset ?? 0;
      player.channel = config?.channel ?? AudioChannel.Sfx;
      player.volume = config?.volume ?? DEF_VOL;
      player.play();
    }
    playOneShot(id, config) {
      if (!config)
        this.play(id, { oneShot: true });
      config.loop = false;
      config.priority = false;
      config.oneShot = true;
      this.play(id, config);
    }
    /**
     * Advances the _playerCacheIndex and stops the player on that position.
     *
     * @returns A BufferPlayer with PlayState.Stopped, or undefined if no player can be stopped.
     */
    _getAvailablePlayer() {
      if (this._amountOfFreePlayers < 1)
        return;
      this._playerCacheIndex = (this._playerCacheIndex + 1) % this._amountOfFreePlayers;
      const player = this._playerCache[this._playerCacheIndex];
      player.stop();
      return player;
    }
    autoplay(id, config) {
      if (this._unlocked) {
        return this.play(id, config);
      }
      const uniqueId = this._generateUniqueId(id);
      this._autoplayStorage.push([uniqueId, config]);
      return uniqueId;
    }
    stop(playId) {
      this._playerCache.forEach((player) => {
        if (player.playId === playId) {
          player.stop();
          return;
        }
      });
    }
    pause(playId) {
      this._playerCache.forEach((player) => {
        if (player.playId === playId) {
          player.pause();
          return;
        }
      });
    }
    resume(playId) {
      this._playerCache.forEach((player) => {
        if (player.playId === playId) {
          player.resume();
          return;
        }
      });
    }
    stopOneShots() {
      this._playerCache.forEach((player) => {
        if (player.oneShot) {
          player.stop();
          return;
        }
      });
    }
    resumeAll() {
      this._playerCache.forEach((player) => {
        player.resume();
      });
    }
    pauseAll() {
      this._playerCache.forEach((player) => {
        player.pause();
      });
    }
    stopAll() {
      this._playerCache.forEach((player) => {
        player.stop();
      });
    }
    setGlobalVolume(channel, volume, time = 0) {
      volume = Math.max(MIN_VOLUME, volume);
      time = _audioContext.currentTime + Math.max(MIN_RAMP_TIME, time);
      switch (channel) {
        case AudioChannel.Music:
          this._musicGain.gain.linearRampToValueAtTime(volume, time);
          break;
        case AudioChannel.Sfx:
          this._sfxGain.gain.linearRampToValueAtTime(volume, time);
          break;
        case AudioChannel.Master:
          this._masterGain.gain.linearRampToValueAtTime(volume, time);
          break;
        default:
          return;
      }
    }
    remove(id) {
      if (id < 0)
        return;
      this.stop(id);
      this._bufferCache[id] = void 0;
      this._instanceCounter[id] = -1;
    }
    removeAll() {
      this.stopAll();
      this._bufferCache.length = 0;
      this._instanceCounter.length = 0;
    }
    getSourceIdFromPlayId(playId) {
      return playId >> SHIFT_AMOUNT;
    }
    get amountOfFreePlayers() {
      return this._amountOfFreePlayers;
    }
    _selectRandomBuffer(bufferList) {
      return bufferList[Math.floor(this.randomBufferSelectFunction() * bufferList.length)];
    }
    _generateUniqueId(id) {
      let instanceCount = this._instanceCounter[id];
      if (!instanceCount)
        instanceCount = 0;
      else if (instanceCount === -1)
        return -1;
      const unique_id = (id << SHIFT_AMOUNT) + instanceCount;
      this._instanceCounter[id] = (instanceCount + 1) % MAX_NUMBER_OF_INSTANCES;
      return unique_id;
    }
    /**
     * @warning This function is for internal use only!
     */
    _returnPriorityPlayer(player) {
      if (!player.priority)
        return;
      for (let i2 = this._playerCache.length - 1; i2 >= 0; i2--) {
        if (this._playerCache[i2] === player) {
          this._playerCache.splice(i2, 1);
          this._playerCache.unshift(player);
          this._amountOfFreePlayers++;
          return;
        }
      }
    }
    _unlockAudioContext() {
      const unlockHandler = () => {
        _audioContext.resume().then(() => {
          window.removeEventListener("click", unlockHandler);
          window.removeEventListener("touch", unlockHandler);
          window.removeEventListener("keydown", unlockHandler);
          window.removeEventListener("mousedown", unlockHandler);
          this._unlocked = true;
          for (const audio of this._autoplayStorage) {
            this._playWithUniqueId(audio[0], audio[1]);
          }
          this._autoplayStorage.length = 0;
        });
      };
      window.addEventListener("click", unlockHandler);
      window.addEventListener("touch", unlockHandler);
      window.addEventListener("keydown", unlockHandler);
      window.addEventListener("mousedown", unlockHandler);
    }
  };
  var EmptyAudioManager = class {
    async load(path, id) {
    }
    async loadBatch(...pair) {
    }
    play(id, config) {
      return -1;
    }
    playOneShot(id, config) {
    }
    autoplay(id, config) {
      return -1;
    }
    stop(playId) {
    }
    pause(playId) {
    }
    resume(playId) {
    }
    stopOneShots() {
    }
    resumeAll() {
    }
    pauseAll() {
    }
    stopAll() {
    }
    setGlobalVolume(channel, volume, time) {
    }
    remove(id) {
    }
    removeAll() {
    }
    getSourceIdFromPlayId(playId) {
      return -1;
    }
    get amountOfFreePlayers() {
      return -1;
    }
  };
  var globalAudioManager = window.AudioContext ? new AudioManager() : new EmptyAudioManager();

  // node_modules/@wonderlandengine/spatial-audio/dist/audio-source.js
  var __decorate21 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var PanningType;
  (function(PanningType2) {
    PanningType2[PanningType2["None"] = 0] = "None";
    PanningType2[PanningType2["Regular"] = 1] = "Regular";
    PanningType2[PanningType2["Hrtf"] = 2] = "Hrtf";
  })(PanningType || (PanningType = {}));
  var posVec = new Float32Array(3);
  var oriVec = new Float32Array(3);
  var distanceModels = ["linear", "exponential", "inverse"];
  var bufferCache = /* @__PURE__ */ new Map();
  async function loadAudio(source) {
    const response = await fetch(source);
    const arrayBuffer = await response.arrayBuffer();
    const buffer = await _audioContext.decodeAudioData(arrayBuffer);
    return buffer;
  }
  async function addBufferToCache(source) {
    let audio;
    if (bufferCache.has(source)) {
      audio = bufferCache.get(source);
      audio.referenceCount += 1;
    } else {
      audio = {
        referenceCount: 1,
        buffer: loadAudio(source)
        // Delay await until bufferCache is set, to avoid subsequent calls with same source to start decoding
      };
      bufferCache.set(source, audio);
    }
    return await audio.buffer;
  }
  function removeBufferFromCache(source) {
    if (!bufferCache.has(source)) {
      return;
    }
    const audioFile = bufferCache.get(source);
    if (audioFile.referenceCount > 1) {
      audioFile.referenceCount -= 1;
    } else {
      bufferCache.delete(source);
    }
  }
  var AudioSource = class extends Component3 {
    static onRegister(engine) {
      engine.registerComponent(AudioListener);
    }
    /** Path to the audio file that should be played. */
    src;
    /**
     * Volume of the audio source.
     *
     * @remarks This will only take effect audio that has not started playing yet. Is the audio already playing, use
     * setVolumeDuringPlayback()
     * @see setVolumeDuringPlayback
     */
    volume;
    /** Whether to loop the sound. */
    loop;
    /** Whether to autoplay the sound. */
    autoplay;
    /**
     * Select the panning method.
     *
     * @warning Enabling HRTF (Head-Related Transfer Function) is computationally more intensive than regular panning!
     */
    spatial;
    /**
     * Set this property if the object will never move.
     * Disabling position updates each frame saves CPU time.
     */
    isStationary;
    /** The distance model used for spatial audio. */
    distanceModel;
    /** The maximum distance for audio falloff. */
    maxDistance;
    /** The reference distance for audio falloff. */
    refDistance;
    /** The rolloff factor for audio falloff. */
    rolloffFactor;
    /** The inner angle of the audio cone. */
    coneInnerAngle;
    /** The outer angle of the audio cone. */
    coneOuterAngle;
    /** The outer gain of the audio cone. */
    coneOuterGain;
    /**
     * The emitter will notify all subscribers when a state change occurs.
     * @see PlayState
     */
    emitter = new Emitter();
    _pannerOptions = {};
    _buffer;
    _pannerNode = new PannerNode(_audioContext);
    _audioNode = new AudioBufferSourceNode(_audioContext);
    _playState = PlayState.Ready;
    _time = 0;
    _lastPlayStartTime = 0;
    _playOffset = 0;
    _gainNode = new GainNode(_audioContext);
    /**
     * Initializes the audio src component.
     * If `autoplay` is enabled, the audio will start playing as soon as the file is loaded.
     */
    async start() {
      this._gainNode.connect(_audioContext.destination);
      if (this.src !== "") {
        this._buffer = await addBufferToCache(this.src);
        this.emitter.notify(PlayState.Ready);
        if (this.autoplay) {
          this.play();
        }
      }
    }
    setAudioChannel(am, channel) {
      this.stop();
      switch (channel) {
        case AudioChannel.Music:
          this._gainNode.disconnect();
          this._gainNode.connect(am["_musicGain"]);
          break;
        case AudioChannel.Sfx:
          this._gainNode.disconnect();
          this._gainNode.connect(am["_sfxGain"]);
          break;
        case AudioChannel.Master:
          this._gainNode.disconnect();
          this._gainNode.connect(am["_masterGain"]);
          break;
        default:
          return;
      }
    }
    /**
     * Plays the audio associated with this audio src.
     *
     * @param buffer Optional parameter that will set the raw audio buffer that should be played. Defaults to internal audio buffer that is set with given audio path.
     * @remarks Is this audio-source currently playing, playback will be restarted.
     */
    async play(buffer = this._buffer) {
      if (this._playState == PlayState.Playing) {
        this.stop();
      } else if (_audioContext.state === "suspended") {
        await _unlockAudioContext();
      }
      this._gainNode.gain.value = this.volume;
      this._audioNode.buffer = buffer;
      this._audioNode.loop = this.loop;
      if (!this.spatial) {
        this._audioNode.connect(this._gainNode);
      } else {
        this._updateSettings();
        this._pannerNode = new PannerNode(_audioContext, this._pannerOptions);
        this._audioNode.connect(this._pannerNode).connect(this._gainNode);
      }
      this._audioNode.start(0, this._playOffset);
      this._lastPlayStartTime = _audioContext.currentTime;
      this._audioNode.onended = () => this.stop();
      this._playState = PlayState.Playing;
      if (!this.isStationary) {
        this.update = this._update.bind(this);
      }
      this.emitter.notify(PlayState.Playing);
    }
    /**
     * Stops the audio associated with this audio src.
     */
    stop() {
      if (this._playState != PlayState.Playing)
        return;
      this._playState = PlayState.Stopped;
      this._audioNode.onended = null;
      this._audioNode.stop();
      this.update = void 0;
      this._audioNode.disconnect();
      this._pannerNode.disconnect();
      this._audioNode = new AudioBufferSourceNode(_audioContext);
      this._playOffset = 0;
      this.emitter.notify(PlayState.Stopped);
    }
    /**
     * Pauses the audio associated with this audio src.
     */
    pause() {
      if (this._playState !== PlayState.Playing)
        return;
      this._playOffset += _audioContext.currentTime - this._lastPlayStartTime;
      this._audioNode.onended = null;
      this._audioNode.stop();
      this._audioNode.disconnect();
      this._pannerNode.disconnect();
      this._audioNode = new AudioBufferSourceNode(_audioContext);
      this._playState = PlayState.Paused;
      this.emitter.notify(PlayState.Paused);
    }
    /**
     * Resumes the audio associated with this audio src.
     */
    resume() {
      if (this._playState == PlayState.Paused) {
        this.play();
      }
    }
    /**
     * Checks if the audio src is currently playing.
     */
    get isPlaying() {
      return this._playState == PlayState.Playing;
    }
    /**
     * Changes the volume during playback.
     * @param v Volume that source should have.
     * @param t Optional parameter that specifies the time it takes for the volume to reach its specified value in
     * seconds (Default is 0).
     */
    setVolumeDuringPlayback(v2, t2 = 0) {
      const volume = Math.max(MIN_VOLUME, v2);
      const time = _audioContext.currentTime + Math.max(MIN_RAMP_TIME, t2);
      this._gainNode.gain.linearRampToValueAtTime(volume, time);
    }
    /**
     * Change out the source.
     *
     * @param path Path to the audio file.
     */
    async changeAudioSource(path) {
      this._buffer = await addBufferToCache(path);
      removeBufferFromCache(this.src);
      this.src = path;
    }
    /**
     * Called when the component is deactivated.
     * Stops the audio playback.
     */
    onDeactivate() {
      this.stop();
    }
    /**
     * Called when the component is destroyed.
     * Stops the audio playback and removes the src from cache.
     */
    onDestroy() {
      this.stop();
      this._gainNode.disconnect();
      removeBufferFromCache(this.src);
    }
    _update(dt) {
      this.object.getPositionWorld(posVec);
      this.object.getForwardWorld(oriVec);
      this._time = _audioContext.currentTime + dt;
      this._pannerNode.positionX.linearRampToValueAtTime(posVec[0], this._time);
      this._pannerNode.positionY.linearRampToValueAtTime(posVec[2], this._time);
      this._pannerNode.positionZ.linearRampToValueAtTime(-posVec[1], this._time);
      this._pannerNode.orientationX.linearRampToValueAtTime(oriVec[0], this._time);
      this._pannerNode.orientationY.linearRampToValueAtTime(oriVec[2], this._time);
      this._pannerNode.orientationZ.linearRampToValueAtTime(-oriVec[1], this._time);
    }
    /**
     * @deprecated Use {@link #volume} instead
     */
    set maxVolume(v2) {
      this.volume = v2;
    }
    /**
     * @deprecated Use {@link #volume} instead
     */
    get maxVolume() {
      return this.volume;
    }
    _updateSettings() {
      this.object.getPositionWorld(posVec);
      this.object.getForwardWorld(oriVec);
      this._pannerOptions = {
        coneInnerAngle: this.coneInnerAngle,
        coneOuterAngle: this.coneOuterAngle,
        coneOuterGain: this.coneOuterGain,
        distanceModel: this._distanceModelSelector(),
        maxDistance: this.maxDistance,
        refDistance: this.refDistance,
        rolloffFactor: this.rolloffFactor,
        panningModel: this.spatial === PanningType.Hrtf ? "HRTF" : "equalpower",
        positionX: posVec[0],
        positionY: posVec[2],
        positionZ: -posVec[1],
        orientationX: oriVec[0],
        orientationY: oriVec[2],
        orientationZ: -oriVec[1]
      };
    }
    _distanceModelSelector() {
      if (distanceModels.includes(this.distanceModel)) {
        return this.distanceModel;
      }
      return "exponential";
    }
  };
  /**
   * The type name for this component.
   */
  __publicField(AudioSource, "TypeName", "audio-source");
  __decorate21([
    property.string()
  ], AudioSource.prototype, "src", void 0);
  __decorate21([
    property.float(1)
  ], AudioSource.prototype, "volume", void 0);
  __decorate21([
    property.bool(false)
  ], AudioSource.prototype, "loop", void 0);
  __decorate21([
    property.bool(false)
  ], AudioSource.prototype, "autoplay", void 0);
  __decorate21([
    property.enum(["none", "panning", "hrtf"], PanningType.Regular)
  ], AudioSource.prototype, "spatial", void 0);
  __decorate21([
    property.bool(false)
  ], AudioSource.prototype, "isStationary", void 0);
  __decorate21([
    property.enum(["linear", "inverse", "exponential"], "exponential")
  ], AudioSource.prototype, "distanceModel", void 0);
  __decorate21([
    property.float(1e4)
  ], AudioSource.prototype, "maxDistance", void 0);
  __decorate21([
    property.float(1)
  ], AudioSource.prototype, "refDistance", void 0);
  __decorate21([
    property.float(1)
  ], AudioSource.prototype, "rolloffFactor", void 0);
  __decorate21([
    property.float(360)
  ], AudioSource.prototype, "coneInnerAngle", void 0);
  __decorate21([
    property.float(0)
  ], AudioSource.prototype, "coneOuterAngle", void 0);
  __decorate21([
    property.float(0)
  ], AudioSource.prototype, "coneOuterGain", void 0);

  // node_modules/@wonderlandengine/components/dist/howler-audio-listener.js
  var HowlerAudioListener = class extends AudioListener {
  };
  __publicField(HowlerAudioListener, "TypeName", "howler-audio-listener");

  // node_modules/@wonderlandengine/components/dist/howler-audio-source.js
  var HowlerAudioSource = class extends AudioSource {
  };
  __publicField(HowlerAudioSource, "TypeName", "howler-audio-source");

  // node_modules/@wonderlandengine/components/dist/utils/utils.js
  function setFirstMaterialTexture(mat, texture, customTextureProperty) {
    if (customTextureProperty !== "auto") {
      mat[customTextureProperty] = texture;
      return true;
    }
    const shader = mat.shader;
    if (shader === "Flat Opaque Textured") {
      mat.flatTexture = texture;
      return true;
    } else if (shader === "Phong Opaque Textured" || shader === "Foliage" || shader === "Phong Normalmapped" || shader === "Phong Lightmapped") {
      mat.diffuseTexture = texture;
      return true;
    } else if (shader === "Particle") {
      mat.mainTexture = texture;
      return true;
    } else if (shader === "DistanceFieldVector") {
      mat.vectorTexture = texture;
      return true;
    } else if (shader === "Background" || shader === "Sky") {
      mat.texture = texture;
      return true;
    } else if (shader === "Physical Opaque Textured") {
      mat.albedoTexture = texture;
      return true;
    }
    return false;
  }
  function deg2rad(value) {
    return value * Math.PI / 180;
  }
  function rad2deg(value) {
    return value * 180 / Math.PI;
  }

  // node_modules/@wonderlandengine/components/dist/image-texture.js
  var __decorate22 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var ImageTexture = class extends Component3 {
    /** URL to download the image from */
    url;
    /** Material to apply the video texture to */
    material;
    /** Name of the texture property to set */
    textureProperty;
    texture;
    start() {
      this.engine.textures.load(this.url, "anonymous").then((texture) => {
        this.texture = texture;
        const mat = this.material;
        if (!setFirstMaterialTexture(mat, texture, this.textureProperty)) {
          console.error("Pipeline", mat.pipeline, "not supported by image-texture");
        }
      }).catch(console.error);
    }
    onDestroy() {
      this.texture?.destroy();
    }
  };
  __publicField(ImageTexture, "TypeName", "image-texture");
  __decorate22([
    property.string()
  ], ImageTexture.prototype, "url", void 0);
  __decorate22([
    property.material({ required: true })
  ], ImageTexture.prototype, "material", void 0);
  __decorate22([
    property.string("auto")
  ], ImageTexture.prototype, "textureProperty", void 0);

  // node_modules/@wonderlandengine/components/dist/mouse-look.js
  var __decorate23 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var preventDefault = (e2) => {
    e2.preventDefault();
  };
  var TEMP_ROT = new Float32Array(4);
  var ROT_MUL = 180 / Math.PI / 100;
  var DOWN_EVENT = "pointerdown";
  var UP_EVENT = "pointerup";
  var MOVE_EVENT = "pointermove";
  var MouseLookComponent = class extends Component3 {
    /** Mouse look sensitivity */
    sensitity = 0.25;
    /** Require a mouse button to be pressed to control view.
     * Otherwise view will allways follow mouse movement */
    requireMouseDown = true;
    /** If "moveOnClick" is enabled, mouse button which should
     * be held down to control view */
    mouseButtonIndex = 0;
    /** Enables pointer lock on "mousedown" event on canvas */
    pointerLockOnClick = false;
    currentRotationY = 0;
    currentRotationX = 0;
    mouseDown = false;
    onActivate() {
      document.addEventListener(MOVE_EVENT, this.onMouseMove);
      const canvas2 = this.engine.canvas;
      if (this.pointerLockOnClick) {
        canvas2.addEventListener(DOWN_EVENT, this.requestPointerLock);
      }
      if (this.mouseButtonIndex === 2) {
        canvas2.addEventListener("contextmenu", preventDefault, false);
      }
      canvas2.addEventListener(DOWN_EVENT, this.onMouseDown);
      canvas2.addEventListener(UP_EVENT, this.onMouseUp);
    }
    onDeactivate() {
      document.removeEventListener(MOVE_EVENT, this.onMouseMove);
      const canvas2 = this.engine.canvas;
      if (this.pointerLockOnClick) {
        canvas2.removeEventListener(DOWN_EVENT, this.requestPointerLock);
      }
      if (this.mouseButtonIndex === 2) {
        canvas2.removeEventListener("contextmenu", preventDefault, false);
      }
      canvas2.removeEventListener(DOWN_EVENT, this.onMouseDown);
      canvas2.removeEventListener(UP_EVENT, this.onMouseUp);
    }
    requestPointerLock = () => {
      const canvas2 = this.engine.canvas;
      canvas2.requestPointerLock = canvas2.requestPointerLock || canvas2.mozRequestPointerLock || canvas2.webkitRequestPointerLock;
      canvas2.requestPointerLock();
    };
    onMouseDown = (e2) => {
      if (e2.button === this.mouseButtonIndex) {
        this.mouseDown = true;
        document.body.style.cursor = "grabbing";
        if (e2.button === 1) {
          e2.preventDefault();
          return false;
        }
      }
    };
    onMouseUp = (e2) => {
      if (e2.button === this.mouseButtonIndex) {
        this.mouseDown = false;
        document.body.style.cursor = "initial";
      }
    };
    onMouseMove = (e2) => {
      if (this.active && (this.mouseDown || !this.requireMouseDown)) {
        this.currentRotationX += -this.sensitity * e2.movementY * ROT_MUL;
        this.currentRotationY += -this.sensitity * e2.movementX * ROT_MUL;
        this.currentRotationX = Math.max(-89, Math.min(89, this.currentRotationX));
        quat_exports.fromEuler(TEMP_ROT, this.currentRotationX, this.currentRotationY, 0);
        this.object.setRotationLocal(TEMP_ROT);
      }
    };
  };
  __publicField(MouseLookComponent, "TypeName", "mouse-look");
  __decorate23([
    property.float(0.25)
  ], MouseLookComponent.prototype, "sensitity", void 0);
  __decorate23([
    property.bool(true)
  ], MouseLookComponent.prototype, "requireMouseDown", void 0);
  __decorate23([
    property.int()
  ], MouseLookComponent.prototype, "mouseButtonIndex", void 0);
  __decorate23([
    property.bool(false)
  ], MouseLookComponent.prototype, "pointerLockOnClick", void 0);

  // node_modules/@wonderlandengine/components/dist/player-height.js
  var __decorate24 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var PlayerHeight = class extends Component3 {
    height = 1.75;
    onSessionStartCallback;
    onSessionEndCallback;
    start() {
      this.object.resetPositionRotation();
      this.object.translateLocal([0, this.height, 0]);
      this.onSessionStartCallback = this.onXRSessionStart.bind(this);
      this.onSessionEndCallback = this.onXRSessionEnd.bind(this);
    }
    onActivate() {
      this.engine.onXRSessionStart.add(this.onSessionStartCallback);
      this.engine.onXRSessionEnd.add(this.onSessionEndCallback);
    }
    onDeactivate() {
      this.engine.onXRSessionStart.remove(this.onSessionStartCallback);
      this.engine.onXRSessionEnd.remove(this.onSessionEndCallback);
    }
    onXRSessionStart() {
      const type = this.engine.xr?.currentReferenceSpaceType;
      if (type !== "local" && type !== "viewer") {
        this.object.resetPositionRotation();
      }
    }
    onXRSessionEnd() {
      const type = this.engine.xr?.currentReferenceSpaceType;
      if (type !== "local" && type !== "viewer") {
        this.object.resetPositionRotation();
        this.object.translateLocal([0, this.height, 0]);
      }
    }
  };
  __publicField(PlayerHeight, "TypeName", "player-height");
  __decorate24([
    property.float(1.75)
  ], PlayerHeight.prototype, "height", void 0);

  // node_modules/@wonderlandengine/components/dist/target-framerate.js
  var __decorate25 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var TargetFramerate = class extends Component3 {
    framerate;
    onActivate() {
      this.engine.onXRSessionStart.add(this.setTargetFramerate);
    }
    onDeactivate() {
      this.engine.onXRSessionStart.remove(this.setTargetFramerate);
    }
    setTargetFramerate = (s) => {
      if (s.supportedFrameRates) {
        const a2 = s.supportedFrameRates;
        a2.sort((a3, b2) => Math.abs(a3 - this.framerate) - Math.abs(b2 - this.framerate));
        s.updateTargetFrameRate(a2[0]);
      }
    };
  };
  __publicField(TargetFramerate, "TypeName", "target-framerate");
  __decorate25([
    property.float(90)
  ], TargetFramerate.prototype, "framerate", void 0);

  // node_modules/@wonderlandengine/components/dist/teleport.js
  var TeleportComponent = class extends Component3 {
    init() {
      this._prevThumbstickAxis = new Float32Array(2);
      this._tempVec = new Float32Array(3);
      this._tempVec0 = new Float32Array(3);
      this._currentIndicatorRotation = 0;
      this.input = this.object.getComponent("input");
      if (!this.input) {
        console.error(this.object.name, "generic-teleport-component.js: input component is required on the object");
        return;
      }
      if (!this.teleportIndicatorMeshObject) {
        console.error(this.object.name, "generic-teleport-component.js: Teleport indicator mesh is missing");
        return;
      }
      if (!this.camRoot) {
        console.error(this.object.name, "generic-teleport-component.js: camRoot not set");
        return;
      }
      this.isIndicating = false;
      this.indicatorHidden = true;
      this.hitSpot = new Float32Array(3);
      this._hasHit = false;
      this._extraRotation = 0;
      this._currentStickAxes = new Float32Array(2);
    }
    start() {
      if (this.handedness == 0) {
        const inputComp = this.object.getComponent("input");
        if (!inputComp) {
          console.warn("teleport component on object", this.object.name, 'was configured with handedness "input component", but object has no input component.');
        } else {
          this.handedness = inputComp.handedness;
          this.input = inputComp;
        }
      } else {
        this.handedness = ["left", "right"][this.handedness - 1];
      }
      this.onSessionStartCallback = this.setupVREvents.bind(this);
      this.teleportIndicatorMeshObject.active = false;
    }
    onActivate() {
      if (this.cam) {
        this.isMouseIndicating = false;
        canvas.addEventListener("mousedown", this.onMouseDown);
        canvas.addEventListener("mouseup", this.onMouseUp);
      }
      this.engine.onXRSessionStart.add(this.onSessionStartCallback);
    }
    onDeactivate() {
      canvas.removeEventListener("mousedown", this.onMouseDown);
      canvas.removeEventListener("mouseup", this.onMouseUp);
      this.engine.onXRSessionStart.remove(this.onSessionStartCallback);
    }
    /* Get current camera Y rotation */
    _getCamRotation() {
      this.eyeLeft.getForward(this._tempVec);
      this._tempVec[1] = 0;
      vec3_exports.normalize(this._tempVec, this._tempVec);
      return Math.atan2(this._tempVec[0], this._tempVec[2]);
    }
    update() {
      let inputLength = 0;
      if (this.gamepad && this.gamepad.axes) {
        this._currentStickAxes[0] = this.gamepad.axes[2];
        this._currentStickAxes[1] = this.gamepad.axes[3];
        inputLength = Math.abs(this._currentStickAxes[0]) + Math.abs(this._currentStickAxes[1]);
      }
      if (!this.isIndicating && this._prevThumbstickAxis[1] >= this.thumbstickActivationThreshhold && this._currentStickAxes[1] < this.thumbstickActivationThreshhold) {
        this.isIndicating = true;
      } else if (this.isIndicating && inputLength < this.thumbstickDeactivationThreshhold) {
        this.isIndicating = false;
        this.teleportIndicatorMeshObject.active = false;
        if (this._hasHit) {
          this._teleportPlayer(this.hitSpot, this._extraRotation);
        }
      }
      if (this.isIndicating && this.teleportIndicatorMeshObject && this.input) {
        const origin = this._tempVec0;
        this.object.getPositionWorld(origin);
        const direction2 = this.object.getForwardWorld(this._tempVec);
        let rayHit = this.rayHit = this.rayCastMode == 0 ? this.engine.scene.rayCast(origin, direction2, 1 << this.floorGroup) : this.engine.physics.rayCast(origin, direction2, 1 << this.floorGroup, this.maxDistance);
        if (rayHit.hitCount > 0) {
          this.indicatorHidden = false;
          this._extraRotation = Math.PI + Math.atan2(this._currentStickAxes[0], this._currentStickAxes[1]);
          this._currentIndicatorRotation = this._getCamRotation() + (this._extraRotation - Math.PI);
          this.teleportIndicatorMeshObject.resetPositionRotation();
          this.teleportIndicatorMeshObject.rotateAxisAngleRad([0, 1, 0], this._currentIndicatorRotation);
          this.teleportIndicatorMeshObject.translate(rayHit.locations[0]);
          this.teleportIndicatorMeshObject.translate([
            0,
            this.indicatorYOffset,
            0
          ]);
          this.teleportIndicatorMeshObject.active = true;
          this.hitSpot.set(rayHit.locations[0]);
          this._hasHit = true;
        } else {
          if (!this.indicatorHidden) {
            this.teleportIndicatorMeshObject.active = false;
            this.indicatorHidden = true;
          }
          this._hasHit = false;
        }
      } else if (this.teleportIndicatorMeshObject && this.isMouseIndicating) {
        this.onMousePressed();
      }
      this._prevThumbstickAxis.set(this._currentStickAxes);
    }
    setupVREvents(s) {
      this.session = s;
      s.addEventListener("end", function() {
        this.gamepad = null;
        this.session = null;
      }.bind(this));
      if (s.inputSources && s.inputSources.length) {
        for (let i2 = 0; i2 < s.inputSources.length; i2++) {
          let inputSource = s.inputSources[i2];
          if (inputSource.handedness == this.handedness) {
            this.gamepad = inputSource.gamepad;
          }
        }
      }
      s.addEventListener("inputsourceschange", function(e2) {
        if (e2.added && e2.added.length) {
          for (let i2 = 0; i2 < e2.added.length; i2++) {
            let inputSource = e2.added[i2];
            if (inputSource.handedness == this.handedness) {
              this.gamepad = inputSource.gamepad;
            }
          }
        }
      }.bind(this));
    }
    onMouseDown = () => {
      this.isMouseIndicating = true;
    };
    onMouseUp = () => {
      this.isMouseIndicating = false;
      this.teleportIndicatorMeshObject.active = false;
      if (this._hasHit) {
        this._teleportPlayer(this.hitSpot, 0);
      }
    };
    onMousePressed() {
      let origin = [0, 0, 0];
      this.cam.getPositionWorld(origin);
      const direction2 = this.cam.getForward(this._tempVec);
      let rayHit = this.rayHit = this.rayCastMode == 0 ? this.engine.scene.rayCast(origin, direction2, 1 << this.floorGroup) : this.engine.physics.rayCast(origin, direction2, 1 << this.floorGroup, this.maxDistance);
      if (rayHit.hitCount > 0) {
        this.indicatorHidden = false;
        direction2[1] = 0;
        vec3_exports.normalize(direction2, direction2);
        this._currentIndicatorRotation = -Math.sign(direction2[2]) * Math.acos(direction2[0]) - Math.PI * 0.5;
        this.teleportIndicatorMeshObject.resetPositionRotation();
        this.teleportIndicatorMeshObject.rotateAxisAngleRad([0, 1, 0], this._currentIndicatorRotation);
        this.teleportIndicatorMeshObject.translate(rayHit.locations[0]);
        this.teleportIndicatorMeshObject.active = true;
        this.hitSpot = rayHit.locations[0];
        this._hasHit = true;
      } else {
        if (!this.indicatorHidden) {
          this.teleportIndicatorMeshObject.active = false;
          this.indicatorHidden = true;
        }
        this._hasHit = false;
      }
    }
    _teleportPlayer(newPosition, rotationToAdd) {
      this.camRoot.rotateAxisAngleRad([0, 1, 0], rotationToAdd);
      const p2 = this._tempVec;
      const p1 = this._tempVec0;
      if (this.session) {
        this.eyeLeft.getPositionWorld(p2);
        this.eyeRight.getPositionWorld(p1);
        vec3_exports.add(p2, p2, p1);
        vec3_exports.scale(p2, p2, 0.5);
      } else {
        this.cam.getPositionWorld(p2);
      }
      this.camRoot.getPositionWorld(p1);
      vec3_exports.sub(p2, p1, p2);
      p2[0] += newPosition[0];
      p2[1] = newPosition[1];
      p2[2] += newPosition[2];
      this.camRoot.setPositionWorld(p2);
    }
  };
  __publicField(TeleportComponent, "TypeName", "teleport");
  __publicField(TeleportComponent, "Properties", {
    /** Object that will be placed as indiciation forwhere the player will teleport to. */
    teleportIndicatorMeshObject: { type: Type.Object },
    /** Root of the player, the object that will be positioned on teleportation. */
    camRoot: { type: Type.Object },
    /** Non-vr camera for use outside of VR */
    cam: { type: Type.Object },
    /** Left eye for use in VR*/
    eyeLeft: { type: Type.Object },
    /** Right eye for use in VR*/
    eyeRight: { type: Type.Object },
    /** Handedness for VR cursors to accept trigger events only from respective controller. */
    handedness: {
      type: Type.Enum,
      values: ["input component", "left", "right", "none"],
      default: "input component"
    },
    /** Collision group of valid "floor" objects that can be teleported on */
    floorGroup: { type: Type.Int, default: 1 },
    /** How far the thumbstick needs to be pushed to have the teleport target indicator show up */
    thumbstickActivationThreshhold: { type: Type.Float, default: -0.7 },
    /** How far the thumbstick needs to be released to execute the teleport */
    thumbstickDeactivationThreshhold: { type: Type.Float, default: 0.3 },
    /** Offset to apply to the indicator object, e.g. to avoid it from Z-fighting with the floor */
    indicatorYOffset: { type: Type.Float, default: 0.01 },
    /** Mode for raycasting, whether to use PhysX or simple collision components */
    rayCastMode: {
      type: Type.Enum,
      values: ["collision", "physx"],
      default: "collision"
    },
    /** Max distance for PhysX raycast */
    maxDistance: { type: Type.Float, default: 100 }
  });

  // node_modules/@wonderlandengine/components/dist/trail.js
  var __decorate26 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var direction = vec3_exports.create();
  var offset = vec3_exports.create();
  var normal = vec3_exports.create();
  var UP = vec3_exports.fromValues(0, 1, 0);
  var Trail = class extends Component3 {
    /** The material to apply to the trail mesh */
    material = null;
    /** The number of segments in the trail mesh */
    segments = 50;
    /** The time interval before recording a new point */
    interval = 0.1;
    /** The width of the trail (in world space) */
    width = 1;
    /** Whether or not the trail should taper off */
    taper = true;
    /**
     * The maximum delta time in seconds, above which the trail resets.
     * This prevents the trail from jumping around when updates happen
     * infrequently (e.g. when the tab doesn't have focus).
     */
    resetThreshold = 0.5;
    _currentPointIndex = 0;
    _timeTillNext = 0;
    _points = [];
    _trailContainer = null;
    _meshComp = null;
    _mesh = null;
    _indexData = null;
    start() {
      this._points = new Array(this.segments + 1);
      for (let i2 = 0; i2 < this._points.length; ++i2) {
        this._points[i2] = vec3_exports.create();
      }
      this._timeTillNext = this.interval;
      this._trailContainer = this.engine.scene.addObject();
      this._trailContainer.setDirty();
      this._meshComp = this._trailContainer.addComponent("mesh");
      this._meshComp.material = this.material;
      const vertexCount = 2 * this._points.length;
      this._indexData = new Uint32Array(6 * this.segments);
      for (let i2 = 0, v2 = 0; i2 < vertexCount - 2; i2 += 2, v2 += 6) {
        this._indexData.subarray(v2, v2 + 6).set([i2 + 1, i2 + 0, i2 + 2, i2 + 2, i2 + 3, i2 + 1]);
      }
      this._mesh = new Mesh(this.engine, {
        vertexCount,
        indexData: this._indexData,
        indexType: MeshIndexType.UnsignedInt
      });
      this._meshComp.mesh = this._mesh;
    }
    updateVertices() {
      if (!this._mesh)
        return;
      const positions = this._mesh.attribute(MeshAttribute.Position);
      const texCoords = this._mesh.attribute(MeshAttribute.TextureCoordinate);
      const normals = this._mesh.attribute(MeshAttribute.Normal);
      vec3_exports.set(direction, 0, 0, 0);
      for (let i2 = 0; i2 < this._points.length; ++i2) {
        const curr = this._points[(this._currentPointIndex + i2 + 1) % this._points.length];
        const next = this._points[(this._currentPointIndex + i2 + 2) % this._points.length];
        if (i2 !== this._points.length - 1) {
          vec3_exports.sub(direction, next, curr);
        }
        vec3_exports.cross(offset, UP, direction);
        vec3_exports.normalize(offset, offset);
        const timeFraction = 1 - this._timeTillNext / this.interval;
        const fraction = (i2 - timeFraction) / this.segments;
        vec3_exports.scale(offset, offset, (this.taper ? fraction : 1) * this.width / 2);
        positions.set(i2 * 2, [
          curr[0] - offset[0],
          curr[1] - offset[1],
          curr[2] - offset[2]
        ]);
        positions.set(i2 * 2 + 1, [
          curr[0] + offset[0],
          curr[1] + offset[1],
          curr[2] + offset[2]
        ]);
        if (normals) {
          vec3_exports.cross(normal, direction, offset);
          vec3_exports.normalize(normal, normal);
          normals.set(i2 * 2, normal);
          normals.set(i2 * 2 + 1, normal);
        }
        if (texCoords) {
          texCoords.set(i2 * 2, [0, fraction]);
          texCoords.set(i2 * 2 + 1, [1, fraction]);
        }
      }
      this._mesh.update();
    }
    resetTrail() {
      this.object.getPositionWorld(this._points[0]);
      for (let i2 = 1; i2 < this._points.length; ++i2) {
        vec3_exports.copy(this._points[i2], this._points[0]);
      }
      this._currentPointIndex = 0;
      this._timeTillNext = this.interval;
    }
    update(dt) {
      this._timeTillNext -= dt;
      if (dt > this.resetThreshold) {
        this.resetTrail();
      }
      if (this._timeTillNext < 0) {
        this._currentPointIndex = (this._currentPointIndex + 1) % this._points.length;
        this._timeTillNext = this._timeTillNext % this.interval + this.interval;
      }
      this.object.getPositionWorld(this._points[this._currentPointIndex]);
      this.updateVertices();
    }
    onActivate() {
      this.resetTrail();
      if (this._meshComp)
        this._meshComp.active = true;
    }
    onDeactivate() {
      if (this._meshComp)
        this._meshComp.active = false;
    }
    onDestroy() {
      if (this._trailContainer)
        this._trailContainer.destroy();
      if (this._mesh)
        this._mesh.destroy();
    }
  };
  __publicField(Trail, "TypeName", "trail");
  __decorate26([
    property.material()
  ], Trail.prototype, "material", void 0);
  __decorate26([
    property.int(50)
  ], Trail.prototype, "segments", void 0);
  __decorate26([
    property.float(0.1)
  ], Trail.prototype, "interval", void 0);
  __decorate26([
    property.float(1)
  ], Trail.prototype, "width", void 0);
  __decorate26([
    property.bool(true)
  ], Trail.prototype, "taper", void 0);
  __decorate26([
    property.float(1)
  ], Trail.prototype, "resetThreshold", void 0);

  // node_modules/@wonderlandengine/components/dist/two-joint-ik-solver.js
  function clamp2(v2, a2, b2) {
    return Math.max(a2, Math.min(v2, b2));
  }
  var rootScaling = new Float32Array(3);
  var tempQuat4 = new Float32Array(4);
  var twoJointIK = function() {
    const ta = new Float32Array(3);
    const ca = new Float32Array(3);
    const ba = new Float32Array(3);
    const ab = new Float32Array(3);
    const cb = new Float32Array(3);
    const axis0 = new Float32Array(3);
    const axis1 = new Float32Array(3);
    const temp = new Float32Array(3);
    return function(root, middle, b2, c2, targetPos, eps, helper) {
      ba.set(b2);
      const lab = vec3_exports.length(ba);
      vec3_exports.sub(ta, b2, c2);
      const lcb = vec3_exports.length(ta);
      ta.set(targetPos);
      const lat = clamp2(vec3_exports.length(ta), eps, lab + lcb - eps);
      ca.set(c2);
      vec3_exports.scale(ab, b2, -1);
      vec3_exports.sub(cb, c2, b2);
      vec3_exports.normalize(ca, ca);
      vec3_exports.normalize(ba, ba);
      vec3_exports.normalize(ab, ab);
      vec3_exports.normalize(cb, cb);
      vec3_exports.normalize(ta, ta);
      const ac_ab_0 = Math.acos(clamp2(vec3_exports.dot(ca, ba), -1, 1));
      const ba_bc_0 = Math.acos(clamp2(vec3_exports.dot(ab, cb), -1, 1));
      const ac_at_0 = Math.acos(clamp2(vec3_exports.dot(ca, ta), -1, 1));
      const ac_ab_1 = Math.acos(clamp2((lcb * lcb - lab * lab - lat * lat) / (-2 * lab * lat), -1, 1));
      const ba_bc_1 = Math.acos(clamp2((lat * lat - lab * lab - lcb * lcb) / (-2 * lab * lcb), -1, 1));
      if (helper) {
        vec3_exports.sub(ba, helper, b2);
        vec3_exports.normalize(ba, ba);
      }
      vec3_exports.cross(axis0, ca, ba);
      vec3_exports.normalize(axis0, axis0);
      vec3_exports.cross(axis1, c2, targetPos);
      vec3_exports.normalize(axis1, axis1);
      middle.transformVectorInverseLocal(temp, axis0);
      root.rotateAxisAngleRadObject(axis1, ac_at_0);
      root.rotateAxisAngleRadObject(axis0, ac_ab_1 - ac_ab_0);
      middle.rotateAxisAngleRadObject(axis0, ba_bc_1 - ba_bc_0);
    };
  }();
  var TwoJointIkSolver = class extends Component3 {
    time = 0;
    middlePos = new Float32Array(3);
    endPos = new Float32Array(3);
    targetPos = new Float32Array(3);
    helperPos = new Float32Array(3);
    rootTransform = new Float32Array(8);
    middleTransform = new Float32Array(8);
    endTransform = new Float32Array(8);
    start() {
      this.root.getTransformLocal(this.rootTransform);
      this.middle.getTransformLocal(this.middleTransform);
      this.end.getTransformLocal(this.endTransform);
    }
    update(dt) {
      this.time += dt;
      this.root.setTransformLocal(this.rootTransform);
      this.middle.setTransformLocal(this.middleTransform);
      this.end.setTransformLocal(this.endTransform);
      this.root.getScalingWorld(rootScaling);
      this.middle.getPositionLocal(this.middlePos);
      this.end.getPositionLocal(this.endPos);
      this.middle.transformPointLocal(this.endPos, this.endPos);
      if (this.helper) {
        this.helper.getPositionWorld(this.helperPos);
        this.root.transformPointInverseWorld(this.helperPos, this.helperPos);
        vec3_exports.div(this.helperPos, this.helperPos, rootScaling);
      }
      this.target.getPositionWorld(this.targetPos);
      this.root.transformPointInverseWorld(this.targetPos, this.targetPos);
      vec3_exports.div(this.targetPos, this.targetPos, rootScaling);
      twoJointIK(this.root, this.middle, this.middlePos, this.endPos, this.targetPos, 0.01, this.helper ? this.helperPos : null, this.time);
      if (this.copyTargetRotation) {
        this.end.setRotationWorld(this.target.getRotationWorld(tempQuat4));
      }
    }
  };
  __publicField(TwoJointIkSolver, "TypeName", "two-joint-ik-solver");
  __publicField(TwoJointIkSolver, "Properties", {
    /** Root bone, never moves */
    root: Property.object(),
    /** Bone attached to the root */
    middle: Property.object(),
    /** Bone attached to the middle */
    end: Property.object(),
    /** Target the joins should reach for */
    target: Property.object(),
    /** Flag for copying rotation from target to end */
    copyTargetRotation: Property.bool(true),
    /** Helper object to use to determine joint rotation axis */
    helper: Property.object()
  });

  // node_modules/@wonderlandengine/components/dist/video-texture.js
  var __decorate27 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var VideoTexture = class extends Component3 {
    /** URL to download video from */
    url;
    /** Material to apply the video texture to */
    material;
    /** Whether to loop the video */
    loop;
    /** Whether to automatically start playing the video */
    autoplay;
    /** Whether to mute sound */
    muted;
    /** Name of the texture property to set */
    textureProperty;
    loaded = false;
    frameUpdateRequested = true;
    video;
    texture;
    start() {
      this.video = document.createElement("video");
      this.video.src = this.url;
      this.video.crossOrigin = "anonymous";
      this.video.playsInline = true;
      this.video.loop = this.loop;
      this.video.muted = this.muted;
      this.video.addEventListener("playing", () => {
        this.loaded = true;
      });
      if (this.autoplay) {
        if (this.muted) {
          this.video?.play();
        } else {
          window.addEventListener("click", this.playAfterUserGesture);
          window.addEventListener("touchstart", this.playAfterUserGesture);
        }
      }
    }
    onDestroy() {
      this.video?.remove();
      this.texture?.destroy();
      if (this.autoplay && !this.muted) {
        window.removeEventListener("click", this.playAfterUserGesture);
        window.removeEventListener("touchstart", this.playAfterUserGesture);
      }
    }
    applyTexture() {
      const mat = this.material;
      const pipeline = mat.pipeline;
      const texture = this.texture = this.engine.textures.create(this.video);
      if (!setFirstMaterialTexture(mat, texture, this.textureProperty)) {
        console.error("Pipeline", pipeline, "not supported by video-texture");
      }
      if ("requestVideoFrameCallback" in this.video) {
        this.video.requestVideoFrameCallback(this.updateVideo.bind(this));
      } else {
        this.video.addEventListener("timeupdate", () => {
          this.frameUpdateRequested = true;
        });
      }
    }
    update(dt) {
      if (this.loaded && this.frameUpdateRequested) {
        if (this.texture) {
          this.texture.update();
        } else {
          this.applyTexture();
        }
        this.frameUpdateRequested = false;
      }
    }
    updateVideo() {
      this.frameUpdateRequested = true;
      this.video.requestVideoFrameCallback(this.updateVideo.bind(this));
    }
    playAfterUserGesture = () => {
      this.video?.play();
      window.removeEventListener("click", this.playAfterUserGesture);
      window.removeEventListener("touchstart", this.playAfterUserGesture);
    };
  };
  __publicField(VideoTexture, "TypeName", "video-texture");
  __decorate27([
    property.string()
  ], VideoTexture.prototype, "url", void 0);
  __decorate27([
    property.material({ required: true })
  ], VideoTexture.prototype, "material", void 0);
  __decorate27([
    property.bool(true)
  ], VideoTexture.prototype, "loop", void 0);
  __decorate27([
    property.bool(true)
  ], VideoTexture.prototype, "autoplay", void 0);
  __decorate27([
    property.bool(true)
  ], VideoTexture.prototype, "muted", void 0);
  __decorate27([
    property.string("auto")
  ], VideoTexture.prototype, "textureProperty", void 0);

  // node_modules/@wonderlandengine/components/dist/vr-mode-active-switch.js
  var VrModeActiveSwitch = class extends Component3 {
    start() {
      this.components = [];
      this.getComponents(this.object);
      this.onXRSessionEnd();
      this.onSessionStartCallback = this.onXRSessionStart.bind(this);
      this.onSessionEndCallback = this.onXRSessionEnd.bind(this);
    }
    onActivate() {
      this.engine.onXRSessionStart.add(this.onSessionStartCallback);
      this.engine.onXRSessionEnd.add(this.onSessionEndCallback);
    }
    onDeactivate() {
      this.engine.onXRSessionStart.remove(this.onSessionStartCallback);
      this.engine.onXRSessionEnd.remove(this.onSessionEndCallback);
    }
    getComponents(obj) {
      const comps = obj.getComponents().filter((c2) => c2.type !== "vr-mode-active-switch");
      this.components = this.components.concat(comps);
      if (this.affectChildren) {
        let children = obj.children;
        for (let i2 = 0; i2 < children.length; ++i2) {
          this.getComponents(children[i2]);
        }
      }
    }
    setComponentsActive(active) {
      const comps = this.components;
      for (let i2 = 0; i2 < comps.length; ++i2) {
        comps[i2].active = active;
      }
    }
    onXRSessionStart() {
      this.setComponentsActive(this.activateComponents == 0);
    }
    onXRSessionEnd() {
      this.setComponentsActive(this.activateComponents != 0);
    }
  };
  __publicField(VrModeActiveSwitch, "TypeName", "vr-mode-active-switch");
  __publicField(VrModeActiveSwitch, "Properties", {
    /** When components should be active: In VR or when not in VR */
    activateComponents: {
      type: Type.Enum,
      values: ["in VR", "in non-VR"],
      default: "in VR"
    },
    /** Whether child object's components should be affected */
    affectChildren: { type: Type.Bool, default: true }
  });

  // node_modules/@wonderlandengine/components/dist/plane-detection.js
  var import_earcut = __toESM(require_earcut(), 1);
  var __decorate28 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var tempVec34 = new Float32Array(3);
  function extentsFromContour(out, points) {
    if (points.length == 0)
      return out;
    let absMaxX = Math.abs(points[0].x);
    let absMaxZ = Math.abs(points[0].z);
    for (let i2 = 1; i2 < points.length; ++i2) {
      absMaxX = Math.max(absMaxX, Math.abs(points[i2].x));
      absMaxZ = Math.max(absMaxZ, Math.abs(points[i2].z));
    }
    out[0] = absMaxX;
    out[1] = 0;
    out[2] = absMaxZ;
  }
  function within(x2, a2, b2) {
    if (a2 > b2)
      return x2 < a2 && x2 > b2;
    return x2 > a2 && x2 < b2;
  }
  function isPointLocalOnXRPlanePolygon(p2, plane) {
    const points = plane.polygon;
    if (points.length < 3)
      return false;
    const pX = p2[0];
    const pZ = p2[2];
    let intersections = 0;
    for (let n = 0, l2 = points.length - 1; n < points.length; ++n) {
      const aX = points[l2].x;
      const aZ = points[l2].z;
      const s = (points[n].z - aZ) / (points[n].x - aX);
      const x2 = Math.abs((pZ - aZ) / s);
      if (x2 >= 0 && x2 <= 1 && within(x2 + pX, aX, points[n].x))
        ++intersections;
      l2 = n;
    }
    return (intersections & 1) == 0;
  }
  function isPointWorldOnXRPlanePolygon(object, p2, plane) {
    if (plane.polygon.length < 3)
      return false;
    isPointLocalOnXRPlanePolygon(object.transformPointInverseWorld(tempVec34, p2), plane);
  }
  function planeMeshFromContour(engine, points, meshToUpdate = null) {
    const vertexCount = points.length;
    const vertices = new Float32Array(vertexCount * 2);
    for (let i2 = 0, d2 = 0; i2 < vertexCount; ++i2, d2 += 2) {
      vertices[d2] = points[i2].x;
      vertices[d2 + 1] = points[i2].z;
    }
    const triangles = (0, import_earcut.default)(vertices);
    const mesh = meshToUpdate || new Mesh(engine, {
      vertexCount,
      /* Assumption here that we will never have more than 256 points
       * in the detected plane meshes! */
      indexType: MeshIndexType.UnsignedByte,
      indexData: triangles
    });
    if (mesh.vertexCount !== vertexCount) {
      console.warn("vertexCount of meshToUpdate did not match required vertexCount");
      return mesh;
    }
    const positions = mesh.attribute(MeshAttribute.Position);
    const textureCoords = mesh.attribute(MeshAttribute.TextureCoordinate);
    const normals = mesh.attribute(MeshAttribute.Normal);
    tempVec34[1] = 0;
    for (let i2 = 0, s = 0; i2 < vertexCount; ++i2, s += 2) {
      tempVec34[0] = vertices[s];
      tempVec34[2] = vertices[s + 1];
      positions.set(i2, tempVec34);
    }
    textureCoords?.set(0, vertices);
    if (normals) {
      tempVec34[0] = 0;
      tempVec34[1] = 1;
      tempVec34[2] = 0;
      for (let i2 = 0; i2 < vertexCount; ++i2) {
        normals.set(i2, tempVec34);
      }
    }
    if (meshToUpdate)
      mesh.update();
    return mesh;
  }
  var _planeLost, planeLost_fn, _planeFound, planeFound_fn, _planeUpdate, planeUpdate_fn, _planeUpdatePose, planeUpdatePose_fn;
  var PlaneDetection = class extends Component3 {
    constructor() {
      super(...arguments);
      __privateAdd(this, _planeLost);
      __privateAdd(this, _planeFound);
      __privateAdd(this, _planeUpdate);
      __privateAdd(this, _planeUpdatePose);
      /**
       * Material to assign to created plane meshes or `null` if meshes should not be created.
       */
      __publicField(this, "planeMaterial", null);
      /**
       * Collision mask to assign to newly created collision components or a negative value if
       * collision components should not be created.
       */
      __publicField(this, "collisionMask", -1);
      /** Map of all planes and their last updated timestamps */
      __publicField(this, "planes", /* @__PURE__ */ new Map());
      /** Objects generated for each XRPlane */
      __publicField(this, "planeObjects", /* @__PURE__ */ new Map());
      /** Called when a plane starts tracking */
      __publicField(this, "onPlaneFound", new Emitter());
      /** Called when a plane stops tracking */
      __publicField(this, "onPlaneLost", new Emitter());
    }
    update() {
      if (!this.engine.xr?.frame)
        return;
      if (this.engine.xr.frame.detectedPlanes === void 0) {
        console.error("plane-detection: WebXR feature not available.");
        this.active = false;
        return;
      }
      const detectedPlanes = this.engine.xr.frame.detectedPlanes;
      for (const [plane, _2] of this.planes) {
        if (!detectedPlanes.has(plane)) {
          __privateMethod(this, _planeLost, planeLost_fn).call(this, plane);
        }
      }
      detectedPlanes.forEach((plane) => {
        if (this.planes.has(plane)) {
          if (plane.lastChangedTime > this.planes.get(plane)) {
            __privateMethod(this, _planeUpdate, planeUpdate_fn).call(this, plane);
          }
        } else {
          __privateMethod(this, _planeFound, planeFound_fn).call(this, plane);
        }
        __privateMethod(this, _planeUpdatePose, planeUpdatePose_fn).call(this, plane);
      });
    }
  };
  _planeLost = new WeakSet();
  planeLost_fn = function(plane) {
    this.planes.delete(plane);
    const o2 = this.planeObjects.get(plane);
    this.onPlaneLost.notify(plane, o2);
    if (o2.objectId > 0)
      o2.destroy();
  };
  _planeFound = new WeakSet();
  planeFound_fn = function(plane) {
    this.planes.set(plane, plane.lastChangedTime);
    const o2 = this.engine.scene.addObject(this.object);
    this.planeObjects.set(plane, o2);
    if (this.planeMaterial) {
      o2.addComponent(MeshComponent, {
        mesh: planeMeshFromContour(this.engine, plane.polygon),
        material: this.planeMaterial
      });
    }
    if (this.collisionMask >= 0) {
      extentsFromContour(tempVec34, plane.polygon);
      tempVec34[1] = 0.025;
      o2.addComponent(CollisionComponent, {
        group: this.collisionMask,
        collider: Collider.Box,
        extents: tempVec34
      });
    }
    this.onPlaneFound.notify(plane, o2);
  };
  _planeUpdate = new WeakSet();
  planeUpdate_fn = function(plane) {
    this.planes.set(plane, plane.lastChangedTime);
    const planeMesh = this.planeObjects.get(plane).getComponent(MeshComponent);
    if (!planeMesh)
      return;
    planeMeshFromContour(this.engine, plane.polygon, planeMesh.mesh);
  };
  _planeUpdatePose = new WeakSet();
  planeUpdatePose_fn = function(plane) {
    const o2 = this.planeObjects.get(plane);
    const pose = this.engine.xr.frame.getPose(plane.planeSpace, this.engine.xr.currentReferenceSpace);
    if (!pose) {
      o2.active = false;
      return;
    }
    setXRRigidTransformLocal(o2, pose.transform);
  };
  __publicField(PlaneDetection, "TypeName", "plane-detection");
  __decorate28([
    property.material()
  ], PlaneDetection.prototype, "planeMaterial", void 0);
  __decorate28([
    property.int()
  ], PlaneDetection.prototype, "collisionMask", void 0);

  // node_modules/@wonderlandengine/components/dist/vrm.js
  var __decorate29 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var VRM_ROLL_AXES = {
    X: [1, 0, 0],
    Y: [0, 1, 0],
    Z: [0, 0, 1]
  };
  var VRM_AIM_AXES = {
    PositiveX: [1, 0, 0],
    NegativeX: [-1, 0, 0],
    PositiveY: [0, 1, 0],
    NegativeY: [0, -1, 0],
    PositiveZ: [0, 0, 1],
    NegativeZ: [0, 0, -1]
  };
  var Rad2Deg2 = 180 / Math.PI;
  var RightVector = vec3_exports.fromValues(1, 0, 0);
  var UpVector = vec3_exports.fromValues(0, 1, 0);
  var ForwardVector = vec3_exports.fromValues(0, 0, 1);
  var Vrm = class extends Component3 {
    /** URL to a VRM file to load */
    src;
    /** Object the VRM is looking at */
    lookAtTarget;
    /** Meta information about the VRM model */
    meta = null;
    /** The humanoid bones of the VRM model */
    bones = {
      /* Torso */
      hips: null,
      spine: null,
      chest: null,
      upperChest: null,
      neck: null,
      /* Head */
      head: null,
      leftEye: null,
      rightEye: null,
      jaw: null,
      /* Legs */
      leftUpperLeg: null,
      leftLowerLeg: null,
      leftFoot: null,
      leftToes: null,
      rightUpperLeg: null,
      rightLowerLeg: null,
      rightFoot: null,
      rightToes: null,
      /* Arms */
      leftShoulder: null,
      leftUpperArm: null,
      leftLowerArm: null,
      leftHand: null,
      rightShoulder: null,
      rightUpperArm: null,
      rightLowerArm: null,
      rightHand: null,
      /* Fingers */
      leftThumbMetacarpal: null,
      leftThumbProximal: null,
      leftThumbDistal: null,
      leftIndexProximal: null,
      leftIndexIntermediate: null,
      leftIndexDistal: null,
      leftMiddleProximal: null,
      leftMiddleIntermediate: null,
      leftMiddleDistal: null,
      leftRingProximal: null,
      leftRingIntermediate: null,
      leftRingDistal: null,
      leftLittleProximal: null,
      leftLittleIntermediate: null,
      leftLittleDistal: null,
      rightThumbMetacarpal: null,
      rightThumbProximal: null,
      rightThumbDistal: null,
      rightIndexProximal: null,
      rightIndexIntermediate: null,
      rightIndexDistal: null,
      rightMiddleProximal: null,
      rightMiddleIntermediate: null,
      rightMiddleDistal: null,
      rightRingProximal: null,
      rightRingIntermediate: null,
      rightRingDistal: null,
      rightLittleProximal: null,
      rightLittleIntermediate: null,
      rightLittleDistal: null
    };
    /** Rotations of the bones in the rest pose (T-pose) */
    restPose = {};
    /* All node constraints, ordered to deal with dependencies */
    _nodeConstraints = [];
    /* VRMC_springBone chains */
    _springChains = [];
    /* Spherical colliders for spring bones */
    _sphereColliders = [];
    /* Capsule shaped colliders for spring bones */
    _capsuleColliders = [];
    /* Indicates which meshes are rendered in first/third person views */
    _firstPersonAnnotations = [];
    /* Contains details for (bone type) lookAt behaviour */
    _lookAt = null;
    /* Whether or not the VRM component has been initialized with `initializeVrm` */
    _initialized = false;
    _tempV3 = vec3_exports.create();
    _tempV3A = vec3_exports.create();
    _tempV3B = vec3_exports.create();
    _tempQuat = quat_exports.create();
    _tempQuatA = quat_exports.create();
    _tempQuatB = quat_exports.create();
    _tempQuat2 = quat2_exports.create();
    _tailToShape = vec3_exports.create();
    _headToTail = vec3_exports.create();
    _inertia = vec3_exports.create();
    _stiffness = vec3_exports.create();
    _external = vec3_exports.create();
    _identityQuat = quat_exports.identity(quat_exports.create());
    async start() {
      if (!this.src) {
        console.error("vrm: src property not set");
        return;
      }
      const prefab = await this.engine.loadGLTF({ url: this.src, extensions: true });
      const { root, extensions } = this.engine.scene.instantiate(prefab);
      root.children.forEach((child) => child.parent = this.object);
      this._initializeVrm(prefab.extensions, extensions?.idMapping);
      root.destroy();
    }
    /**
     * Parses the VRM glTF extensions and initializes the vrm component.
     * @param extensions The glTF extensions for the VRM model
     */
    _initializeVrm(extensions, idMapping) {
      if (this._initialized) {
        throw new Error("VRM component has already been initialized");
      }
      const VRMC_vrm = extensions.root["VRMC_vrm"];
      if (!VRMC_vrm) {
        throw new Error("Missing VRM extensions");
      }
      if (VRMC_vrm.specVersion !== "1.0") {
        throw new Error(`Unsupported VRM version, only 1.0 is supported, but encountered '${VRMC_vrm.specVersion}'`);
      }
      this.meta = VRMC_vrm.meta;
      this._parseHumanoid(VRMC_vrm.humanoid, idMapping);
      if (VRMC_vrm.firstPerson) {
        this._parseFirstPerson(VRMC_vrm.firstPerson, extensions);
      }
      if (VRMC_vrm.lookAt) {
        this._parseLookAt(VRMC_vrm.lookAt);
      }
      this._findAndParseNodeConstraints(extensions, idMapping);
      const springBone = extensions.root["VRMC_springBone"];
      if (springBone) {
        this._parseAndInitializeSpringBones(springBone, idMapping);
      }
      this._initialized = true;
    }
    _parseHumanoid(humanoid, idMapping) {
      for (const boneName in humanoid.humanBones) {
        if (!(boneName in this.bones)) {
          console.warn(`Unrecognized bone '${boneName}'`);
          continue;
        }
        const node = humanoid.humanBones[boneName].node;
        const objectId = idMapping[node];
        this.bones[boneName] = this.engine.scene.wrap(objectId);
        this.restPose[boneName] = this.bones[boneName].getRotationLocal(quat_exports.create());
      }
    }
    _parseFirstPerson(firstPerson, idMapping) {
      for (const meshAnnotation of firstPerson.meshAnnotations) {
        const annotation = {
          node: this.engine.scene.wrap(idMapping[meshAnnotation.node]),
          firstPerson: true,
          thirdPerson: true
        };
        switch (meshAnnotation.type) {
          case "firstPersonOnly":
            annotation.thirdPerson = false;
            break;
          case "thirdPersonOnly":
            annotation.firstPerson = false;
            break;
          case "both":
            break;
          case "auto":
            console.warn("First person mesh annotation type 'auto' is not supported, treating as 'both'!");
            break;
          default:
            console.error(`Invalid mesh annotation type '${meshAnnotation.type}'`);
            break;
        }
        this._firstPersonAnnotations.push(annotation);
      }
    }
    _parseLookAt(lookAt2) {
      if (lookAt2.type !== "bone") {
        console.warn(`Unsupported lookAt type '${lookAt2.type}', only 'bone' is supported`);
        return;
      }
      const parseRangeMap = (rangeMap) => {
        return {
          inputMaxValue: rangeMap.inputMaxValue,
          outputScale: rangeMap.outputScale
        };
      };
      this._lookAt = {
        offsetFromHeadBone: lookAt2.offsetFromHeadBone || [0, 0, 0],
        horizontalInner: parseRangeMap(lookAt2.rangeMapHorizontalInner),
        horizontalOuter: parseRangeMap(lookAt2.rangeMapHorizontalOuter),
        verticalDown: parseRangeMap(lookAt2.rangeMapVerticalDown),
        verticalUp: parseRangeMap(lookAt2.rangeMapVerticalUp)
      };
    }
    _findAndParseNodeConstraints(extensions, idMapping) {
      const traverse = (object) => {
        const nodeExtensions = extensions.node[object.objectId];
        if (nodeExtensions && "VRMC_node_constraint" in nodeExtensions) {
          const nodeConstraintExtension = nodeExtensions["VRMC_node_constraint"];
          const constraint = nodeConstraintExtension.constraint;
          let type, axis;
          if ("roll" in constraint) {
            type = "roll";
            axis = VRM_ROLL_AXES[constraint.roll.rollAxis];
          } else if ("aim" in constraint) {
            type = "aim";
            axis = VRM_AIM_AXES[constraint.aim.aimAxis];
          } else if ("rotation" in constraint) {
            type = "rotation";
          }
          if (type) {
            const source = this.engine.scene.wrap(idMapping[constraint[type].source]);
            this._nodeConstraints.push({
              type,
              source,
              destination: object,
              axis,
              weight: constraint[type].weight,
              /* Rest pose */
              destinationRestLocalRotation: object.getRotationLocal(quat_exports.create()),
              sourceRestLocalRotation: source.getRotationLocal(quat_exports.create()),
              sourceRestLocalRotationInv: quat_exports.invert(quat_exports.create(), source.getRotationLocal(this._tempQuat))
            });
          } else {
            console.warn("Unrecognized or invalid VRMC_node_constraint, ignoring it");
          }
        }
        for (const child of object.children) {
          traverse(child);
        }
      };
      traverse(this.object);
    }
    _parseAndInitializeSpringBones(springBone, idMapping) {
      const colliders = (springBone.colliders || []).map((collider, i2) => {
        const shapeType = "capsule" in collider.shape ? "capsule" : "sphere";
        return {
          id: i2,
          object: this.engine.scene.wrap(idMapping[collider.node]),
          shape: {
            isCapsule: shapeType === "capsule",
            radius: collider.shape[shapeType].radius,
            offset: collider.shape[shapeType].offset,
            tail: collider.shape[shapeType].tail
          },
          cache: {
            head: vec3_exports.create(),
            tail: vec3_exports.create()
          }
        };
      });
      this._sphereColliders = colliders.filter((c2) => !c2.shape.isCapsule);
      this._capsuleColliders = colliders.filter((c2) => c2.shape.isCapsule);
      const colliderGroups = (springBone.colliderGroups || []).map((group) => ({
        name: group.name,
        colliders: group.colliders.map((c2) => colliders[c2])
      }));
      for (const spring of springBone.springs) {
        const joints = [];
        for (const joint of spring.joints) {
          const springJoint = {
            hitRadius: 0,
            stiffness: 1,
            gravityPower: 0,
            gravityDir: [0, -1, 0],
            dragForce: 0.5,
            node: null,
            state: null
          };
          Object.assign(springJoint, joint);
          springJoint.node = this.engine.scene.wrap(idMapping[joint.node]);
          joints.push(springJoint);
        }
        const springChainColliders = (spring.colliderGroups || []).flatMap((cg) => colliderGroups[cg].colliders);
        this._springChains.push({
          name: spring.name,
          center: spring.center ? this.engine.scene.wrap(idMapping[spring.center]) : null,
          joints,
          sphereColliders: springChainColliders.filter((c2) => !c2.shape.isCapsule),
          capsuleColliders: springChainColliders.filter((c2) => c2.shape.isCapsule)
        });
      }
      for (const springChain of this._springChains) {
        for (let i2 = 0; i2 < springChain.joints.length - 1; ++i2) {
          const springBoneJoint = springChain.joints[i2];
          const childSpringBoneJoint = springChain.joints[i2 + 1];
          const springBonePosition = springBoneJoint.node.getPositionWorld(vec3_exports.create());
          const childSpringBonePosition = childSpringBoneJoint.node.getPositionWorld(vec3_exports.create());
          const boneDirection = vec3_exports.subtract(this._tempV3A, springBonePosition, childSpringBonePosition);
          const state = {
            prevTail: vec3_exports.copy(vec3_exports.create(), childSpringBonePosition),
            currentTail: vec3_exports.copy(vec3_exports.create(), childSpringBonePosition),
            initialLocalRotation: springBoneJoint.node.getRotationLocal(quat_exports.create()),
            initialLocalTransformInvert: quat2_exports.invert(quat2_exports.create(), springBoneJoint.node.getTransformLocal(this._tempQuat2)),
            boneAxis: vec3_exports.normalize(vec3_exports.create(), childSpringBoneJoint.node.getPositionLocal(this._tempV3)),
            /* Ensure bone length is at least 1cm to avoid jittery behaviour from zero-length bones */
            boneLength: Math.max(0.01, vec3_exports.length(boneDirection)),
            /* Tail positions in center space, if needed */
            prevTailCenter: null,
            currentTailCenter: null
          };
          if (springChain.center) {
            state.prevTailCenter = springChain.center.transformPointInverseWorld(vec3_exports.create(), childSpringBonePosition);
            state.currentTailCenter = vec3_exports.copy(vec3_exports.create(), childSpringBonePosition);
          }
          springBoneJoint.state = state;
        }
      }
    }
    update(dt) {
      if (!this._initialized) {
        return;
      }
      this._resolveLookAt();
      this._resolveConstraints();
      this._updateSpringBones(dt);
    }
    _rangeMap(rangeMap, input) {
      const maxValue = rangeMap.inputMaxValue;
      const outputScale = rangeMap.outputScale;
      return Math.min(input, maxValue) / maxValue * outputScale;
    }
    _resolveLookAt() {
      if (!this._lookAt || !this.lookAtTarget) {
        return;
      }
      const lookAtSource = this.bones.head.transformPointWorld(this._tempV3A, this._lookAt.offsetFromHeadBone);
      const lookAtTarget = this.lookAtTarget.getPositionWorld(this._tempV3B);
      const lookAtDirection = vec3_exports.sub(this._tempV3A, lookAtTarget, lookAtSource);
      vec3_exports.normalize(lookAtDirection, lookAtDirection);
      this.bones.head.parent.transformVectorInverseWorld(lookAtDirection);
      const z = vec3_exports.dot(lookAtDirection, ForwardVector);
      const x2 = vec3_exports.dot(lookAtDirection, RightVector);
      const yaw = Math.atan2(x2, z) * Rad2Deg2;
      const xz = Math.sqrt(x2 * x2 + z * z);
      const y2 = vec3_exports.dot(lookAtDirection, UpVector);
      let pitch = Math.atan2(-y2, xz) * Rad2Deg2;
      if (pitch > 0) {
        pitch = this._rangeMap(this._lookAt.verticalDown, pitch);
      } else {
        pitch = -this._rangeMap(this._lookAt.verticalUp, -pitch);
      }
      if (this.bones.leftEye) {
        let yawLeft = yaw;
        if (yawLeft > 0) {
          yawLeft = this._rangeMap(this._lookAt.horizontalInner, yawLeft);
        } else {
          yawLeft = -this._rangeMap(this._lookAt.horizontalOuter, -yawLeft);
        }
        const eyeRotation = quat_exports.fromEuler(this._tempQuatA, pitch, yawLeft, 0);
        this.bones.leftEye.setRotationLocal(quat_exports.multiply(eyeRotation, this.restPose.leftEye, eyeRotation));
      }
      if (this.bones.rightEye) {
        let yawRight = yaw;
        if (yawRight > 0) {
          yawRight = this._rangeMap(this._lookAt.horizontalOuter, yawRight);
        } else {
          yawRight = -this._rangeMap(this._lookAt.horizontalInner, -yawRight);
        }
        const eyeRotation = quat_exports.fromEuler(this._tempQuatA, pitch, yawRight, 0);
        this.bones.rightEye.setRotationLocal(quat_exports.multiply(eyeRotation, this.restPose.rightEye, eyeRotation));
      }
    }
    _resolveConstraints() {
      for (const nodeConstraint of this._nodeConstraints) {
        this._resolveConstraint(nodeConstraint);
      }
    }
    _resolveConstraint(nodeConstraint) {
      const dstRestQuat = nodeConstraint.destinationRestLocalRotation;
      const srcRestQuatInv = nodeConstraint.sourceRestLocalRotationInv;
      const targetQuat = quat_exports.identity(this._tempQuatA);
      switch (nodeConstraint.type) {
        case "roll":
          {
            const deltaSrcQuat = quat_exports.multiply(this._tempQuatA, srcRestQuatInv, nodeConstraint.source.rotationLocal);
            const deltaSrcQuatInParent = quat_exports.multiply(this._tempQuatA, nodeConstraint.sourceRestLocalRotation, deltaSrcQuat);
            quat_exports.mul(deltaSrcQuatInParent, deltaSrcQuatInParent, srcRestQuatInv);
            const dstRestQuatInv = quat_exports.invert(this._tempQuatB, dstRestQuat);
            const deltaSrcQuatInDst = quat_exports.multiply(this._tempQuatB, dstRestQuatInv, deltaSrcQuatInParent);
            quat_exports.multiply(deltaSrcQuatInDst, deltaSrcQuatInDst, dstRestQuat);
            const toVec = vec3_exports.transformQuat(this._tempV3A, nodeConstraint.axis, deltaSrcQuatInDst);
            const fromToQuat = quat_exports.rotationTo(this._tempQuatA, nodeConstraint.axis, toVec);
            quat_exports.mul(targetQuat, dstRestQuat, quat_exports.invert(this._tempQuat, fromToQuat));
            quat_exports.mul(targetQuat, targetQuat, deltaSrcQuatInDst);
          }
          break;
        case "aim":
          {
            const dstParentWorldQuat = nodeConstraint.destination.parent.rotationWorld;
            const fromVec = vec3_exports.transformQuat(this._tempV3A, nodeConstraint.axis, dstRestQuat);
            vec3_exports.transformQuat(fromVec, fromVec, dstParentWorldQuat);
            const toVec = nodeConstraint.source.getTranslationWorld(this._tempV3B);
            vec3_exports.sub(toVec, toVec, nodeConstraint.destination.getTranslationWorld(this._tempV3));
            vec3_exports.normalize(toVec, toVec);
            const fromToQuat = quat_exports.rotationTo(this._tempQuatA, fromVec, toVec);
            quat_exports.mul(targetQuat, quat_exports.invert(this._tempQuat, dstParentWorldQuat), fromToQuat);
            quat_exports.mul(targetQuat, targetQuat, dstParentWorldQuat);
            quat_exports.mul(targetQuat, targetQuat, dstRestQuat);
          }
          break;
        case "rotation":
          {
            const srcDeltaQuat = quat_exports.mul(targetQuat, srcRestQuatInv, nodeConstraint.source.rotationLocal);
            quat_exports.mul(targetQuat, dstRestQuat, srcDeltaQuat);
          }
          break;
      }
      quat_exports.slerp(targetQuat, dstRestQuat, targetQuat, nodeConstraint.weight);
      nodeConstraint.destination.rotationLocal = targetQuat;
    }
    _updateSpringBones(dt) {
      this._sphereColliders.forEach(({ object, shape, cache }) => {
        const offset2 = vec3_exports.copy(cache.head, shape.offset);
        object.transformVectorWorld(offset2);
        vec3_exports.add(cache.head, object.getPositionWorld(this._tempV3), offset2);
      });
      this._capsuleColliders.forEach(({ object, shape, cache }) => {
        const shapeCenter = object.getPositionWorld(this._tempV3A);
        const headOffset = vec3_exports.copy(cache.head, shape.offset);
        object.transformVectorWorld(headOffset);
        vec3_exports.add(cache.head, shapeCenter, headOffset);
        const tailOffset = vec3_exports.copy(cache.tail, shape.tail);
        object.transformVectorWorld(tailOffset);
        vec3_exports.add(cache.tail, shapeCenter, tailOffset);
      });
      this._springChains.forEach((springChain) => {
        for (let i2 = 0; i2 < springChain.joints.length - 1; ++i2) {
          const joint = springChain.joints[i2];
          if (!joint.state)
            continue;
          const parentWorldRotation = joint.node.parent ? joint.node.parent.getRotationWorld(this._tempQuat) : this._identityQuat;
          const inertia = this._inertia;
          if (springChain.center) {
            vec3_exports.sub(inertia, joint.state.currentTailCenter, joint.state.prevTailCenter);
            springChain.center.transformVectorWorld(inertia);
          } else {
            vec3_exports.sub(inertia, joint.state.currentTail, joint.state.prevTail);
          }
          vec3_exports.scale(inertia, inertia, 1 - joint.dragForce);
          const stiffness = vec3_exports.copy(this._stiffness, joint.state.boneAxis);
          vec3_exports.transformQuat(stiffness, stiffness, joint.state.initialLocalRotation);
          vec3_exports.transformQuat(stiffness, stiffness, parentWorldRotation);
          vec3_exports.scale(stiffness, stiffness, dt * joint.stiffness);
          const external = vec3_exports.scale(this._external, joint.gravityDir, dt * joint.gravityPower);
          const nextTail = vec3_exports.copy(this._tempV3A, joint.state.currentTail);
          vec3_exports.add(nextTail, nextTail, inertia);
          vec3_exports.add(nextTail, nextTail, stiffness);
          vec3_exports.add(nextTail, nextTail, external);
          const worldPosition = joint.node.getPositionWorld(this._tempV3B);
          vec3_exports.sub(nextTail, nextTail, worldPosition);
          vec3_exports.normalize(nextTail, nextTail);
          vec3_exports.scaleAndAdd(nextTail, worldPosition, nextTail, joint.state.boneLength);
          for (const { shape, cache } of springChain.sphereColliders) {
            let tailToShape = this._tailToShape;
            const sphereCenter = cache.head;
            tailToShape = vec3_exports.sub(tailToShape, nextTail, sphereCenter);
            const radius = shape.radius + joint.hitRadius;
            const dist3 = vec3_exports.length(tailToShape) - radius;
            if (dist3 < 0) {
              vec3_exports.normalize(tailToShape, tailToShape);
              vec3_exports.scaleAndAdd(nextTail, nextTail, tailToShape, -dist3);
              vec3_exports.sub(nextTail, nextTail, worldPosition);
              vec3_exports.normalize(nextTail, nextTail);
              vec3_exports.scaleAndAdd(nextTail, worldPosition, nextTail, joint.state.boneLength);
            }
          }
          for (const { shape, cache } of springChain.capsuleColliders) {
            let tailToShape = this._tailToShape;
            const head = cache.head;
            const tail = cache.tail;
            tailToShape = vec3_exports.sub(tailToShape, nextTail, head);
            const headToTail = vec3_exports.sub(this._headToTail, tail, head);
            const dot6 = vec3_exports.dot(headToTail, tailToShape);
            if (vec3_exports.squaredLength(headToTail) <= dot6) {
              vec3_exports.sub(tailToShape, nextTail, tail);
            } else if (dot6 > 0) {
              vec3_exports.scale(headToTail, headToTail, dot6 / vec3_exports.squaredLength(headToTail));
              vec3_exports.sub(tailToShape, tailToShape, headToTail);
            }
            const radius = shape.radius + joint.hitRadius;
            const dist3 = vec3_exports.length(tailToShape) - radius;
            if (dist3 < 0) {
              vec3_exports.normalize(tailToShape, tailToShape);
              vec3_exports.scaleAndAdd(nextTail, nextTail, tailToShape, -dist3);
              vec3_exports.sub(nextTail, nextTail, worldPosition);
              vec3_exports.normalize(nextTail, nextTail);
              vec3_exports.scaleAndAdd(nextTail, worldPosition, nextTail, joint.state.boneLength);
            }
          }
          vec3_exports.copy(joint.state.prevTail, joint.state.currentTail);
          vec3_exports.copy(joint.state.currentTail, nextTail);
          if (springChain.center) {
            vec3_exports.copy(joint.state.prevTailCenter, joint.state.currentTailCenter);
            vec3_exports.copy(joint.state.currentTailCenter, nextTail);
            springChain.center.transformPointInverseWorld(joint.state.currentTailCenter);
          }
          joint.node.parent.transformPointInverseWorld(nextTail);
          const nextTailDualQuat = quat2_exports.fromTranslation(this._tempQuat2, nextTail);
          quat2_exports.multiply(nextTailDualQuat, joint.state.initialLocalTransformInvert, nextTailDualQuat);
          quat2_exports.getTranslation(nextTail, nextTailDualQuat);
          vec3_exports.normalize(nextTail, nextTail);
          const jointRotation = quat_exports.rotationTo(this._tempQuatA, joint.state.boneAxis, nextTail);
          joint.node.setRotationLocal(quat_exports.mul(this._tempQuatA, joint.state.initialLocalRotation, jointRotation));
        }
      });
    }
    /**
     * @param firstPerson Whether the model should render for first person or third person views
     */
    set firstPerson(firstPerson) {
      this._firstPersonAnnotations.forEach((annotation) => {
        const visible = firstPerson == annotation.firstPerson || firstPerson != annotation.thirdPerson;
        annotation.node.getComponents("mesh").forEach((mesh) => {
          mesh.active = visible;
        });
      });
    }
  };
  __publicField(Vrm, "TypeName", "vrm");
  __decorate29([
    property.string()
  ], Vrm.prototype, "src", void 0);
  __decorate29([
    property.object()
  ], Vrm.prototype, "lookAtTarget", void 0);

  // node_modules/@wonderlandengine/components/dist/wasd-controls.js
  var __decorate30 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var _direction2 = new Float32Array(3);
  var _tempDualQuat = new Float32Array(8);
  var WasdControlsComponent = class extends Component3 {
    /** Movement speed in m/s. */
    speed;
    /** Flag for only moving the object on the global x & z planes */
    lockY;
    /** Object of which the orientation is used to determine forward direction */
    headObject;
    right = false;
    down = false;
    left = false;
    up = false;
    start() {
      this.headObject = this.headObject || this.object;
    }
    onActivate() {
      window.addEventListener("keydown", this.press);
      window.addEventListener("keyup", this.release);
    }
    onDeactivate() {
      window.removeEventListener("keydown", this.press);
      window.removeEventListener("keyup", this.release);
    }
    update() {
      vec3_exports.zero(_direction2);
      if (this.up)
        _direction2[2] -= 1;
      if (this.down)
        _direction2[2] += 1;
      if (this.left)
        _direction2[0] -= 1;
      if (this.right)
        _direction2[0] += 1;
      vec3_exports.normalize(_direction2, _direction2);
      _direction2[0] *= this.speed;
      _direction2[2] *= this.speed;
      vec3_exports.transformQuat(_direction2, _direction2, this.headObject.getTransformWorld(_tempDualQuat));
      if (this.lockY) {
        _direction2[1] = 0;
        vec3_exports.normalize(_direction2, _direction2);
        vec3_exports.scale(_direction2, _direction2, this.speed);
      }
      this.object.translateLocal(_direction2);
    }
    press = (e2) => {
      this.handleKey(e2, true);
    };
    release = (e2) => {
      this.handleKey(e2, false);
    };
    handleKey(e2, b2) {
      if (e2.code === "ArrowUp" || e2.code === "KeyW" || e2.code === "KeyZ") {
        this.up = b2;
      } else if (e2.code === "ArrowRight" || e2.code === "KeyD") {
        this.right = b2;
      } else if (e2.code === "ArrowDown" || e2.code === "KeyS") {
        this.down = b2;
      } else if (e2.code === "ArrowLeft" || e2.code === "KeyA" || e2.code === "KeyQ") {
        this.left = b2;
      }
    }
  };
  __publicField(WasdControlsComponent, "TypeName", "wasd-controls");
  __decorate30([
    property.float(0.1)
  ], WasdControlsComponent.prototype, "speed", void 0);
  __decorate30([
    property.bool(false)
  ], WasdControlsComponent.prototype, "lockY", void 0);
  __decorate30([
    property.object()
  ], WasdControlsComponent.prototype, "headObject", void 0);

  // node_modules/@wonderlandengine/components/dist/input-profile.js
  var __decorate31 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var _tempVec = vec3_exports.create();
  var _tempQuat = quat_exports.create();
  var _tempRotation1 = new Float32Array(4);
  var _tempRotation2 = new Float32Array(4);
  var minTemp = new Float32Array(3);
  var maxTemp = new Float32Array(3);
  var hands = ["left", "right"];
  var _InputProfile = class extends Component3 {
    _gamepadObjects = {};
    _controllerModel = null;
    _defaultControllerComponents;
    _handedness;
    _profileJSON = null;
    _buttons = [];
    _axes = [];
    /**
     * The XR gamepad associated with the current input source.
     */
    gamepad;
    /**
     * A reference to the emitter which triggered on model lodaed event.
     */
    onModelLoaded = new Emitter();
    /**
     * Returns url of input profile json file
     */
    url;
    /**
     * A set of components to filter during component retrieval.
     */
    toFilter = /* @__PURE__ */ new Set(["vr-mode-active-mode-switch"]);
    /**
     * The index representing the handedness of the controller (0 for left, 1 for right).
     */
    handedness = 0;
    /**
     * The base path where XR input profiles are stored.
     */
    defaultBasePath;
    /**
     * An optional folder path for loading custom XR input profiles.
     */
    customBasePath;
    /**
     * The default 3D controller model used when a custom model fails to load.
     */
    defaultController;
    /**
     * The object which has HandTracking component added to it.
     */
    trackedHand;
    /**
     * If true, the input profile will be mapped to the default controller, and no dynamic 3D model of controller will be loaded.
     */
    mapToDefaultController;
    /**
     * If true, adds a VR mode switch component to the loaded controller model.
     */
    addVrModeSwitch;
    onActivate() {
      this._handedness = hands[this.handedness];
      const defaultHandName = "Hand" + this._handedness.charAt(0).toUpperCase() + this._handedness.slice(1);
      this.trackedHand = this.trackedHand ?? this.object.parent?.findByNameRecursive(defaultHandName)[0];
      this.defaultController = this.defaultController || this.object.children[0];
      this._defaultControllerComponents = this._getComponents(this.defaultController);
      this.engine.onXRSessionStart.add(() => {
        this.engine.xr?.session.addEventListener("inputsourceschange", this._onInputSourcesChange);
      });
    }
    onDeactivate() {
      this.engine.xr?.session?.removeEventListener("inputsourceschange", this._onInputSourcesChange);
    }
    /**
     * Sets newly loaded controllers for the HandTracking component to proper switching.
     * @param controllerObject The controller object.
     * @hidden
     */
    _setHandTrackingControllers(controllerObject) {
      const handtrackingComponent = this.trackedHand.getComponent(HandTracking);
      if (!handtrackingComponent)
        return;
      handtrackingComponent.controllerToDeactivate = controllerObject;
    }
    /**
     * Retrieves all components from the specified object and its children.
     * @param obj The object to retrieve components from.
     * @return An array of components.
     * @hidden
     */
    _getComponents(obj) {
      const components = [];
      if (obj == null)
        return components;
      const stack = [obj];
      while (stack.length > 0) {
        const currentObj = stack.pop();
        const comps = currentObj.getComponents().filter((c2) => !this.toFilter.has(c2.type));
        components.push(...comps);
        const children = currentObj.children;
        for (let i2 = children.length - 1; i2 >= 0; --i2) {
          stack.push(children[i2]);
        }
      }
      return components;
    }
    /**
     * Activates or deactivates components based on the specified boolean value.
     * @param active If true, components are set to active; otherwise, they are set to inactive.
     * @hidden
     */
    _setComponentsActive(active) {
      const comps = this._defaultControllerComponents;
      if (comps == void 0)
        return;
      for (let i2 = 0; i2 < comps.length; ++i2) {
        comps[i2].active = active;
      }
    }
    /**
     * Event handler triggered when XR input sources change.
     * Detects new XR input sources and initiates the loading of input profiles.
     * @param event The XR input source change event.
     * @hidden
     */
    _onInputSourcesChange = (event) => {
      if (this._isModelLoaded() && !this.mapToDefaultController) {
        this._setComponentsActive(false);
      }
      event.added.forEach((xrInputSource) => {
        if (xrInputSource.hand != null)
          return;
        if (this._handedness != xrInputSource.handedness)
          return;
        this.gamepad = xrInputSource.gamepad;
        const profile = this.customBasePath !== "" ? this.customBasePath : this.defaultBasePath + xrInputSource.profiles[0];
        this.url = profile + "/profile.json";
        this._profileJSON = _InputProfile.Cache.get(this.url) ?? null;
        if (this._profileJSON != null)
          return;
        fetch(this.url).then((res) => res.json()).then((out) => {
          this._profileJSON = out;
          _InputProfile.Cache.set(this.url, this._profileJSON);
          if (!this._isModelLoaded())
            this._loadAndMapGamepad(profile);
        }).catch((e2) => {
          console.error(`Failed to load profile from ${this.url}. Reason:`, e2);
        });
      });
    };
    /**
     * Checks if the 3D controller model is loaded.
     * @return True if the model is loaded; otherwise, false.
     * @hidden
     */
    _isModelLoaded() {
      return this._controllerModel !== null;
    }
    /**
     * Loads the 3D controller model and caches the mapping to the gamepad.
     * @param profile The path to the input profile.
     * @hidden
     */
    async _loadAndMapGamepad(profile) {
      const assetPath = profile + "/" + this._handedness + ".glb";
      this._controllerModel = this.defaultController;
      if (!this.mapToDefaultController) {
        try {
          this._controllerModel = await this.engine.scene.append(assetPath);
        } catch (e2) {
          console.error(`Failed to load i-p controller model. Reason:`, e2, `Continuing with ${this._handedness} default controller.`);
          this._setComponentsActive(true);
        }
        this._controllerModel.parent = this.object;
        this._controllerModel.setPositionLocal([0, 0, 0]);
        this._setComponentsActive(false);
        if (this.addVrModeSwitch)
          this._controllerModel.addComponent(VrModeActiveSwitch);
        this.onModelLoaded.notify();
      }
      this._cacheGamepadObjectsFromProfile(this._profileJSON, this._controllerModel);
      this._setHandTrackingControllers(this._controllerModel);
      this.update = () => this._mapGamepadInput();
    }
    /**
     * Caches gamepad objects (buttons, axes) from the loaded input profile.
     * @hidden
     */
    _cacheGamepadObjectsFromProfile(profile, obj) {
      const components = profile.layouts[this._handedness].components;
      if (!components)
        return;
      this._buttons = [];
      this._axes = [];
      for (const i2 in components) {
        const visualResponses = components[i2].visualResponses;
        if (components[i2].rootNodeName === "menu")
          continue;
        for (const j2 in visualResponses) {
          const visualResponse = visualResponses[j2];
          const valueNode = visualResponse.valueNodeName;
          const minNode = visualResponse.minNodeName;
          const maxNode = visualResponse.maxNodeName;
          this._gamepadObjects[valueNode] = obj.findByNameRecursive(valueNode)[0];
          this._gamepadObjects[minNode] = obj.findByNameRecursive(minNode)[0];
          this._gamepadObjects[maxNode] = obj.findByNameRecursive(maxNode)[0];
          const prop = visualResponses[j2].componentProperty;
          const response = {
            target: this._gamepadObjects[valueNode],
            min: this._gamepadObjects[minNode],
            max: this._gamepadObjects[maxNode],
            id: components[i2].gamepadIndices[prop]
            // Assign a unique ID
          };
          switch (prop) {
            case "button":
              this._buttons.push(response);
              break;
            case "xAxis":
            case "yAxis":
              this._axes.push(response);
              break;
          }
        }
      }
    }
    /**
     * Assigns a transformed position and rotation to the target based on minimum and maximum values and a normalized input value.
     * @param target The target object to be transformed.
     * @param min The minimum object providing transformation limits.
     * @param max The maximum object providing transformation limits.
     * @param value The normalized input value.
     * @hidden
     */
    _assignTransform(target, min3, max3, value) {
      vec3_exports.lerp(_tempVec, min3.getPositionWorld(minTemp), max3.getPositionWorld(maxTemp), value);
      target.setPositionWorld(_tempVec);
      quat_exports.lerp(_tempQuat, min3.getRotationWorld(_tempRotation1), max3.getRotationWorld(_tempRotation2), value);
      quat_exports.normalize(_tempQuat, _tempQuat);
      target.setRotationWorld(_tempQuat);
    }
    /**
     * Maps input values (buttons, axes) to the 3D controller model.
     * @hidden
     */
    _mapGamepadInput() {
      for (const button of this._buttons) {
        const buttonValue = this.gamepad.buttons[button.id].value;
        this._assignTransform(button.target, button.min, button.max, buttonValue);
      }
      for (const axis of this._axes) {
        const axisValue = this.gamepad.axes[axis.id];
        const normalizedAxisValue = (axisValue + 1) / 2;
        this._assignTransform(axis.target, axis.min, axis.max, normalizedAxisValue);
      }
    }
  };
  var InputProfile = _InputProfile;
  __publicField(InputProfile, "TypeName", "input-profile");
  /**
   * A cache to store loaded profiles for reuse.
   */
  __publicField(InputProfile, "Cache", /* @__PURE__ */ new Map());
  __decorate31([
    property.enum(hands, 0)
  ], InputProfile.prototype, "handedness", void 0);
  __decorate31([
    property.string("https://cdn.jsdelivr.net/npm/@webxr-input-profiles/assets@latest/dist/profiles/")
  ], InputProfile.prototype, "defaultBasePath", void 0);
  __decorate31([
    property.string()
  ], InputProfile.prototype, "customBasePath", void 0);
  __decorate31([
    property.object()
  ], InputProfile.prototype, "defaultController", void 0);
  __decorate31([
    property.object()
  ], InputProfile.prototype, "trackedHand", void 0);
  __decorate31([
    property.bool(false)
  ], InputProfile.prototype, "mapToDefaultController", void 0);
  __decorate31([
    property.bool(true)
  ], InputProfile.prototype, "addVrModeSwitch", void 0);

  // node_modules/@wonderlandengine/components/dist/orbital-camera.js
  var __decorate32 = function(decorators, target, key, desc) {
    var c2 = arguments.length, r2 = c2 < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d2;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
      r2 = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i2 = decorators.length - 1; i2 >= 0; i2--)
        if (d2 = decorators[i2])
          r2 = (c2 < 3 ? d2(r2) : c2 > 3 ? d2(target, key, r2) : d2(target, key)) || r2;
    return c2 > 3 && r2 && Object.defineProperty(target, key, r2), r2;
  };
  var preventDefault2 = (e2) => {
    e2.preventDefault();
  };
  var tempVec5 = [0, 0, 0];
  var tempquat = quat_exports.create();
  var tempquat2 = quat_exports.create();
  var tempVec35 = vec3_exports.create();
  var OrbitalCamera = class extends Component3 {
    mouseButtonIndex = 0;
    radial = 5;
    minElevation = 0;
    maxElevation = 89.99;
    minZoom = 0.01;
    maxZoom = 10;
    xSensitivity = 0.5;
    ySensitivity = 0.5;
    zoomSensitivity = 0.02;
    damping = 0.9;
    target = null;
    _mouseDown = false;
    _origin = vec3_exports.create();
    _originCache = vec3_exports.create();
    _azimuth = 0;
    _polar = 45;
    _initialPinchDistance = 0;
    _touchStartX = 0;
    _touchStartY = 0;
    _azimuthSpeed = 0;
    _polarSpeed = 0;
    init() {
      if (this.target) {
        this.target.getPositionWorld(this._origin);
      } else {
        this.object.getPositionWorld(this._origin);
      }
    }
    start() {
      this._polar = Math.min(this.maxElevation, Math.max(this.minElevation, this._polar));
      this._updateCamera();
    }
    onActivate() {
      const canvas2 = this.engine.canvas;
      if (this.mouseButtonIndex === 2) {
        canvas2.addEventListener("contextmenu", preventDefault2, { passive: false });
      }
      canvas2.addEventListener("mousedown", this._onMouseDown);
      canvas2.addEventListener("wheel", this._onMouseScroll, { passive: false });
      canvas2.addEventListener("touchstart", this._onTouchStart, { passive: false });
      canvas2.addEventListener("touchmove", this._onTouchMove, { passive: false });
      canvas2.addEventListener("touchend", this._onTouchEnd);
    }
    onDeactivate() {
      const canvas2 = this.engine.canvas;
      if (this.mouseButtonIndex === 2) {
        canvas2.removeEventListener("contextmenu", preventDefault2);
      }
      canvas2.removeEventListener("mousemove", this._onMouseMove);
      canvas2.removeEventListener("mousedown", this._onMouseDown);
      canvas2.removeEventListener("wheel", this._onMouseScroll);
      canvas2.removeEventListener("touchstart", this._onTouchStart);
      canvas2.removeEventListener("touchmove", this._onTouchMove);
      canvas2.removeEventListener("touchend", this._onTouchEnd);
      this._mouseDown = false;
      this._initialPinchDistance = 0;
      this._touchStartX = 0;
      this._touchStartY = 0;
      this._azimuthSpeed = 0;
      this._polarSpeed = 0;
    }
    update() {
      if (this.target) {
        this.target.getPositionWorld(this._origin);
      }
      this._azimuthSpeed *= this.damping;
      this._polarSpeed *= this.damping;
      if (Math.abs(this._azimuthSpeed) < 0.01)
        this._azimuthSpeed = 0;
      if (Math.abs(this._polarSpeed) < 0.01)
        this._polarSpeed = 0;
      this._azimuth += this._azimuthSpeed;
      this._polar += this._polarSpeed;
      this._polar = Math.min(this.maxElevation, Math.max(this.minElevation, this._polar));
      if (this._azimuthSpeed !== 0 || this._polarSpeed !== 0 || vec3_exports.equals(this._origin, this._originCache) === false) {
        this._updateCamera();
        vec3_exports.copy(this._originCache, this._origin);
      }
    }
    /**
     * Get the closest position to the given position on the orbit sphere of the camera.
     * This can be used to get a position and rotation to transition to.
     *
     * You pass this a position object. The method calculates the closest positition and updates the position parameter.
     * It also sets the rotation parameter to reflect the rotate the camera will have when it is on the orbit sphere,
     * pointing towards the center.
     * @param position the position to get the closest position to
     * @param rotation the rotation to get the closest position to
     */
    getClosestPosition(position, rotation) {
      this.object.getRotationWorld(tempquat);
      this.object.lookAt(this._origin);
      this.object.getRotationWorld(tempquat2);
      if (quat_exports.dot(tempquat, tempquat2) < 0) {
        quat_exports.scale(tempquat2, tempquat2, -1);
      }
      this.object.setRotationWorld(tempquat);
      const directionToCamera = vec3_exports.create();
      vec3_exports.subtract(directionToCamera, position, this._origin);
      vec3_exports.normalize(directionToCamera, directionToCamera);
      const nearestPointOnSphere = vec3_exports.create();
      vec3_exports.scale(nearestPointOnSphere, directionToCamera, this.radial);
      vec3_exports.add(nearestPointOnSphere, nearestPointOnSphere, this._origin);
      vec3_exports.copy(position, nearestPointOnSphere);
      quat_exports.copy(rotation, tempquat2);
    }
    /**
     * Set the camera position based on the given position and calculate the rotation.
     * @param cameraPosition the position to set the camera to
     */
    setPosition(cameraPosition) {
      const centerOfOrbit = this._origin;
      vec3_exports.subtract(tempVec35, cameraPosition, centerOfOrbit);
      vec3_exports.normalize(tempVec35, tempVec35);
      const azimuth = Math.atan2(tempVec35[0], tempVec35[2]);
      const polar = Math.acos(tempVec35[1]);
      const azimuthDeg = rad2deg(azimuth);
      const polarDeg = 90 - rad2deg(polar);
      this._azimuth = azimuthDeg;
      this._polar = polarDeg;
    }
    /**
     * Update the camera position based on the current azimuth,
     * polar and radial values
     */
    _updateCamera() {
      const azimuthInRadians = deg2rad(this._azimuth);
      const polarInRadians = deg2rad(this._polar);
      tempVec5[0] = this.radial * Math.sin(azimuthInRadians) * Math.cos(polarInRadians);
      tempVec5[1] = this.radial * Math.sin(polarInRadians);
      tempVec5[2] = this.radial * Math.cos(azimuthInRadians) * Math.cos(polarInRadians);
      this.object.setPositionWorld(tempVec5);
      this.object.translateWorld(this._origin);
      this.object.lookAt(this._origin);
    }
    /* Mouse Event Handlers */
    _onMouseDown = (e2) => {
      window.addEventListener("mouseup", this._onMouseUp);
      window.addEventListener("mousemove", this._onMouseMove);
      if (e2.button === this.mouseButtonIndex) {
        this._mouseDown = true;
        document.body.style.cursor = "grabbing";
        if (e2.button === 1) {
          e2.preventDefault();
          return false;
        }
      }
    };
    _onMouseUp = (e2) => {
      window.removeEventListener("mouseup", this._onMouseUp);
      window.removeEventListener("mousemove", this._onMouseMove);
      if (e2.button === this.mouseButtonIndex) {
        this._mouseDown = false;
        document.body.style.cursor = "initial";
      }
    };
    _onMouseMove = (e2) => {
      if (this.active && this._mouseDown) {
        if (this.active && this._mouseDown) {
          this._azimuthSpeed = -(e2.movementX * this.xSensitivity);
          this._polarSpeed = e2.movementY * this.ySensitivity;
        }
      }
    };
    _onMouseScroll = (e2) => {
      e2.preventDefault();
      this.radial *= 1 - e2.deltaY * this.zoomSensitivity * -1e-3;
      this.radial = Math.min(this.maxZoom, Math.max(this.minZoom, this.radial));
      this._updateCamera();
    };
    /* Touch event handlers */
    _onTouchStart = (e2) => {
      if (e2.touches.length === 1) {
        e2.preventDefault();
        this._touchStartX = e2.touches[0].clientX;
        this._touchStartY = e2.touches[0].clientY;
        this._mouseDown = true;
      } else if (e2.touches.length === 2) {
        this._initialPinchDistance = this._getDistanceBetweenTouches(e2.touches);
        e2.preventDefault();
      }
    };
    _onTouchMove = (e2) => {
      if (!this.active || !this._mouseDown) {
        return;
      }
      e2.preventDefault();
      if (e2.touches.length === 1) {
        const deltaX = e2.touches[0].clientX - this._touchStartX;
        const deltaY = e2.touches[0].clientY - this._touchStartY;
        this._azimuthSpeed = -(deltaX * this.xSensitivity);
        this._polarSpeed = deltaY * this.ySensitivity;
        this._touchStartX = e2.touches[0].clientX;
        this._touchStartY = e2.touches[0].clientY;
      } else if (e2.touches.length === 2) {
        const currentPinchDistance = this._getDistanceBetweenTouches(e2.touches);
        const pinchScale = this._initialPinchDistance / currentPinchDistance;
        this.radial *= pinchScale;
        this.radial = Math.min(this.maxZoom, Math.max(this.minZoom, this.radial));
        this._updateCamera();
        this._initialPinchDistance = currentPinchDistance;
      }
    };
    _onTouchEnd = (e2) => {
      if (e2.touches.length < 2) {
        this._mouseDown = false;
      }
      if (e2.touches.length === 1) {
        this._touchStartX = e2.touches[0].clientX;
        this._touchStartY = e2.touches[0].clientY;
      }
    };
    /**
     * Helper function to calculate the distance between two touch points
     * @param touches list of touch points
     * @returns distance between the two touch points
     */
    _getDistanceBetweenTouches(touches) {
      const dx = touches[0].clientX - touches[1].clientX;
      const dy = touches[0].clientY - touches[1].clientY;
      return Math.sqrt(dx * dx + dy * dy);
    }
  };
  __publicField(OrbitalCamera, "TypeName", "orbital-camera");
  __decorate32([
    property.int()
  ], OrbitalCamera.prototype, "mouseButtonIndex", void 0);
  __decorate32([
    property.float(5)
  ], OrbitalCamera.prototype, "radial", void 0);
  __decorate32([
    property.float()
  ], OrbitalCamera.prototype, "minElevation", void 0);
  __decorate32([
    property.float(89.99)
  ], OrbitalCamera.prototype, "maxElevation", void 0);
  __decorate32([
    property.float()
  ], OrbitalCamera.prototype, "minZoom", void 0);
  __decorate32([
    property.float(10)
  ], OrbitalCamera.prototype, "maxZoom", void 0);
  __decorate32([
    property.float(0.5)
  ], OrbitalCamera.prototype, "xSensitivity", void 0);
  __decorate32([
    property.float(0.5)
  ], OrbitalCamera.prototype, "ySensitivity", void 0);
  __decorate32([
    property.float(0.02)
  ], OrbitalCamera.prototype, "zoomSensitivity", void 0);
  __decorate32([
    property.float(0.9)
  ], OrbitalCamera.prototype, "damping", void 0);
  __decorate32([
    property.object()
  ], OrbitalCamera.prototype, "target", void 0);

  // js/components/guide-example.ts
  var guide_example_exports = {};
  __export(guide_example_exports, {
    GuideExample: () => GuideExample
  });

  // js/classes/Tags.ts
  var _Tags2 = class {
    _tagList = /* @__PURE__ */ new Map();
    static get instance() {
      if (!_Tags2._instance) {
        _Tags2._instance = new _Tags2();
      }
      return _Tags2._instance;
    }
    constructor() {
    }
    static setTag(tag, hexagonTileID) {
      const instance = _Tags2.instance;
      if (!instance._tagList.has(tag)) {
        instance._tagList.set(tag, /* @__PURE__ */ new Set());
      }
      instance._tagList.get(tag)?.add(hexagonTileID);
    }
    static getTags(hexagonTileID) {
      const instance = _Tags2.instance;
      const tags = [];
      for (const [tag, tileIDs] of instance._tagList.entries()) {
        if (tileIDs.has(hexagonTileID)) {
          tags.push(tag);
        }
      }
      return tags;
    }
    static hasTag(tag, hexagonTileID) {
      const instance = _Tags2.instance;
      return instance._tagList.get(tag)?.has(hexagonTileID) ?? false;
    }
    static removeTag(tag, hexagonTileID) {
      const instance = _Tags2.instance;
      if (instance._tagList.has(tag)) {
        const tileIDs = instance._tagList.get(tag);
        if (tileIDs?.delete(hexagonTileID)) {
          if (tileIDs.size === 0) {
            instance._tagList.delete(tag);
          }
          return true;
        }
      }
      return false;
    }
    static getTilesWithTag(tag) {
      const instance = _Tags2.instance;
      return Array.from(instance._tagList.get(tag) || []);
    }
    static getTileWithTag(tag) {
      return _Tags2.getTilesWithTag(tag)[0];
    }
  };
  var Tags2 = _Tags2;
  __publicField(Tags2, "_instance");

  // js/classes/HexagonTile.ts
  var TILE_SIZE = 1;
  var HexagonTile = class {
    /**
     * Creates a new HexagonTile instance.
     * @param x - The x-coordinate in cube coordinates.
     * @param y - The y-coordinate in cube coordinates.
     * @param z - The z-coordinate in cube coordinates.
     */
    constructor(x2, y2, z) {
      this.x = x2;
      this.y = y2;
      this.z = z;
      this._id = `${x2},${y2},${z}`;
    }
    _id;
    get id() {
      return this._id;
    }
    /**
     * Calculates the neighboring tiles in cube coordinates.
     * @returns An array of neighboring tiles' cube coordinates.
     */
    neighbors() {
      const directions = [
        [1, 0, -1],
        [1, -1, 0],
        [0, -1, 1],
        [-1, 0, 1],
        [-1, 1, 0],
        [0, 1, -1]
        // [1, -1, 0],
        // [1, 0, -1],
        // [0, 1, -1],
        // [-1, 1, 0],
        // [-1, 0, 1],
        // [0, -1, 1],
      ];
      return directions.map((a2) => {
        return {
          x: this.x + a2[0],
          y: this.y + a2[1],
          z: this.z + a2[2]
        };
      });
    }
    /**
     * Converts the cube coordinates of this tile to 2D coordinates.
     * @returns The 2D position of the tile.
     */
    to2D() {
      const x2D = TILE_SIZE * Math.sqrt(3) * (this.x + this.z / 2);
      const y2D = TILE_SIZE * (3 / 2) * this.z;
      return { x: x2D, y: y2D };
    }
    /**
     * Converts 2D coordinates to cube coordinates and rounds to the nearest hex tile.
     * @param x2D - The x-coordinate in 2D space.
     * @param y2D - The y-coordinate in 2D space.
     * @returns The cube coordinates of the nearest hex tile.
     */
    static from2D(x2D, y2D) {
      const q = (x2D * Math.sqrt(3) / 3 - y2D / 3) / TILE_SIZE;
      const r2 = y2D * 2 / 3 / TILE_SIZE;
      const [x2, y2, z] = HexagonTile.roundCube(q, -q - r2, r2);
      return { x: x2, y: y2, z };
    }
    /**
     * Rounds cube coordinates to the nearest hex tile.
     * @param x - The x-coordinate in cube space.
     * @param y - The y-coordinate in cube space.
     * @param z - The z-coordinate in cube space.
     * @returns The rounded cube coordinates.
     */
    static roundCube(x2, y2, z) {
      let rx = Math.round(x2);
      let ry = Math.round(y2);
      let rz = Math.round(z);
      const xDiff = Math.abs(rx - x2);
      const yDiff = Math.abs(ry - y2);
      const zDiff = Math.abs(rz - z);
      if (xDiff > yDiff && xDiff > zDiff) {
        rx = -ry - rz;
      } else if (yDiff > zDiff) {
        ry = -rx - rz;
      } else {
        rz = -rx - ry;
      }
      return [rx, ry, rz];
    }
    addTag(tag) {
      Tags2.setTag(tag, this._id);
    }
    hasTag(tag) {
      return Tags2.hasTag(tag, this._id);
    }
    equals(other) {
      return this.x === other.x && this.y === other.y && this.z === other.z;
    }
  };

  // node_modules/@preact/signals-core/dist/signals-core.module.js
  var i = Symbol.for("preact-signals");
  function t() {
    if (!(e > 1)) {
      var i2, t2 = false;
      !function() {
        var i3 = c;
        c = void 0;
        while (void 0 !== i3) {
          var t3 = i3.S;
          if (t3.v === i3.v) {
            for (var n2 = t3.t; void 0 !== n2; n2 = n2.x)
              if (n2.i === i3.i)
                n2.i = t3.i;
          }
          i3 = i3.o;
        }
      }();
      while (void 0 !== v) {
        var n = v;
        v = void 0;
        h++;
        while (void 0 !== n) {
          var r2 = n.u;
          n.u = void 0;
          n.f &= -3;
          if (!(8 & n.f) && w(n))
            try {
              n.c();
            } catch (n2) {
              if (!t2) {
                i2 = n2;
                t2 = true;
              }
            }
          n = r2;
        }
      }
      h = 0;
      e--;
      if (t2)
        throw i2;
    } else
      e--;
  }
  var r;
  var o = void 0;
  function f(i2) {
    var t2 = o, n = r;
    o = void 0;
    r = void 0;
    try {
      return i2();
    } finally {
      o = t2;
      r = n;
    }
  }
  var v = void 0;
  var e = 0;
  var h = 0;
  var u = 0;
  var c = void 0;
  var a = 0;
  function d(i2) {
    if (void 0 !== o) {
      var t2 = i2.n;
      if (void 0 === t2 || t2.t !== o) {
        t2 = { i: 0, S: i2, p: o.s, n: void 0, t: o, e: void 0, x: void 0, r: t2 };
        if (void 0 !== o.s)
          o.s.n = t2;
        o.s = t2;
        i2.n = t2;
        if (32 & o.f)
          i2.S(t2);
        return t2;
      } else if (-1 === t2.i) {
        t2.i = 0;
        if (void 0 !== t2.n) {
          t2.n.p = t2.p;
          if (void 0 !== t2.p)
            t2.p.n = t2.n;
          t2.p = o.s;
          t2.n = void 0;
          o.s.n = t2;
          o.s = t2;
        }
        return t2;
      }
    }
  }
  function l(i2, t2) {
    this.v = i2;
    this.i = 0;
    this.n = void 0;
    this.t = void 0;
    this.l = 0;
    this.W = null == t2 ? void 0 : t2.watched;
    this.Z = null == t2 ? void 0 : t2.unwatched;
    this.name = null == t2 ? void 0 : t2.name;
  }
  l.prototype.brand = i;
  l.prototype.h = function() {
    return true;
  };
  l.prototype.S = function(i2) {
    var t2 = this, n = this.t;
    if (n !== i2 && void 0 === i2.e) {
      i2.x = n;
      this.t = i2;
      if (void 0 !== n)
        n.e = i2;
      else
        f(function() {
          var i3;
          null == (i3 = t2.W) || i3.call(t2);
        });
    }
  };
  l.prototype.U = function(i2) {
    var t2 = this;
    if (void 0 !== this.t) {
      var n = i2.e, r2 = i2.x;
      if (void 0 !== n) {
        n.x = r2;
        i2.e = void 0;
      }
      if (void 0 !== r2) {
        r2.e = n;
        i2.x = void 0;
      }
      if (i2 === this.t) {
        this.t = r2;
        if (void 0 === r2)
          f(function() {
            var i3;
            null == (i3 = t2.Z) || i3.call(t2);
          });
      }
    }
  };
  l.prototype.subscribe = function(i2) {
    var t2 = this;
    return x(function() {
      var n = t2.value;
      f(function() {
        return i2(n);
      });
    }, { name: "sub" });
  };
  l.prototype.valueOf = function() {
    return this.value;
  };
  l.prototype.toString = function() {
    return this.value + "";
  };
  l.prototype.toJSON = function() {
    return this.value;
  };
  l.prototype.peek = function() {
    var i2 = this;
    return f(function() {
      return i2.value;
    });
  };
  Object.defineProperty(l.prototype, "value", { get: function() {
    var i2 = d(this);
    if (void 0 !== i2)
      i2.i = this.i;
    return this.v;
  }, set: function(i2) {
    if (i2 !== this.v) {
      if (h > 100)
        throw new Error("Cycle detected");
      !function(i3) {
        if (0 !== e && 0 === h) {
          if (i3.l !== u) {
            i3.l = u;
            c = { S: i3, v: i3.v, i: i3.i, o: c };
          }
        }
      }(this);
      this.v = i2;
      this.i++;
      a++;
      e++;
      try {
        for (var n = this.t; void 0 !== n; n = n.x)
          n.t.N();
      } finally {
        t();
      }
    }
  } });
  function y(i2, t2) {
    return new l(i2, t2);
  }
  function w(i2) {
    for (var t2 = i2.s; void 0 !== t2; t2 = t2.n)
      if (t2.S.i !== t2.i || !t2.S.h() || t2.S.i !== t2.i)
        return true;
    return false;
  }
  function b(i2) {
    for (var t2 = i2.s; void 0 !== t2; t2 = t2.n) {
      var n = t2.S.n;
      if (void 0 !== n)
        t2.r = n;
      t2.S.n = t2;
      t2.i = -1;
      if (void 0 === t2.n) {
        i2.s = t2;
        break;
      }
    }
  }
  function _(i2) {
    var t2 = i2.s, n = void 0;
    while (void 0 !== t2) {
      var r2 = t2.p;
      if (-1 === t2.i) {
        t2.S.U(t2);
        if (void 0 !== r2)
          r2.n = t2.n;
        if (void 0 !== t2.n)
          t2.n.p = r2;
      } else
        n = t2;
      t2.S.n = t2.r;
      if (void 0 !== t2.r)
        t2.r = void 0;
      t2 = r2;
    }
    i2.s = n;
  }
  function j(i2, t2) {
    l.call(this, void 0, t2);
    this.x = i2;
    this.s = void 0;
    this.g = a - 1;
    this.f = 4;
  }
  j.prototype = new l();
  j.prototype.h = function() {
    this.f &= -3;
    if (1 & this.f)
      return false;
    if (32 == (36 & this.f))
      return true;
    this.f &= -5;
    if (this.g === a)
      return true;
    this.g = a;
    this.f |= 1;
    if (this.i > 0 && !w(this)) {
      this.f &= -2;
      return true;
    }
    var i2 = o;
    try {
      b(this);
      o = this;
      var t2 = this.x();
      if (16 & this.f || this.v !== t2 || 0 === this.i) {
        this.v = t2;
        this.f &= -17;
        this.i++;
      }
    } catch (i3) {
      this.v = i3;
      this.f |= 16;
      this.i++;
    }
    o = i2;
    _(this);
    this.f &= -2;
    return true;
  };
  j.prototype.S = function(i2) {
    if (void 0 === this.t) {
      this.f |= 36;
      for (var t2 = this.s; void 0 !== t2; t2 = t2.n)
        t2.S.S(t2);
    }
    l.prototype.S.call(this, i2);
  };
  j.prototype.U = function(i2) {
    if (void 0 !== this.t) {
      l.prototype.U.call(this, i2);
      if (void 0 === this.t) {
        this.f &= -33;
        for (var t2 = this.s; void 0 !== t2; t2 = t2.n)
          t2.S.U(t2);
      }
    }
  };
  j.prototype.N = function() {
    if (!(2 & this.f)) {
      this.f |= 6;
      for (var i2 = this.t; void 0 !== i2; i2 = i2.x)
        i2.t.N();
    }
  };
  Object.defineProperty(j.prototype, "value", { get: function() {
    if (1 & this.f)
      throw new Error("Cycle detected");
    var i2 = d(this);
    this.h();
    if (void 0 !== i2)
      i2.i = this.i;
    if (16 & this.f)
      throw this.v;
    return this.v;
  } });
  function O(i2) {
    var n = i2.j;
    i2.j = void 0;
    if ("function" == typeof n) {
      e++;
      var r2 = o;
      o = void 0;
      try {
        n();
      } catch (t2) {
        i2.x = void 0;
        i2.f &= -2;
        i2.f |= 8;
        m(i2);
        throw t2;
      } finally {
        o = r2;
        t();
      }
    }
  }
  function m(i2) {
    for (var t2 = i2.s; void 0 !== t2; t2 = t2.n)
      t2.S.U(t2);
    i2.s = void 0;
    O(i2);
  }
  function g(i2) {
    if (o !== this)
      throw new Error("Out-of-order effect");
    _(this);
    o = i2;
    this.f &= -2;
    try {
      if (8 & this.f)
        m(this);
    } finally {
      t();
    }
  }
  function S(i2, t2) {
    this.x = i2;
    this.j = void 0;
    this.s = void 0;
    this.u = void 0;
    this.f = 32;
    this.name = null == t2 ? void 0 : t2.name;
    if (r)
      r.push(this);
  }
  S.prototype.c = function() {
    var i2 = this.S();
    try {
      if (8 & this.f)
        return;
      if (void 0 === this.x)
        return;
      var t2 = this.x();
      if ("function" == typeof t2)
        this.j = t2;
    } finally {
      i2();
    }
  };
  S.prototype.S = function() {
    if (1 & this.f)
      throw new Error("Cycle detected");
    this.f |= 1;
    this.f &= -9;
    O(this);
    b(this);
    e++;
    var i2 = o;
    o = this;
    return g.bind(this, i2);
  };
  S.prototype.N = function() {
    if (!(2 & this.f)) {
      this.f |= 2;
      this.u = v;
      v = this;
    }
  };
  S.prototype.d = function() {
    this.x = void 0;
    this.f |= 8;
    if (!(1 & this.f))
      m(this);
  };
  S.prototype.dispose = function() {
    this.d();
  };
  function x(i2, t2) {
    var n = new S(i2, t2);
    try {
      n.c();
    } catch (i3) {
      n.d();
      throw i3;
    }
    var r2 = n.d.bind(n);
    r2[Symbol.dispose] = r2;
    return r2;
  }

  // js/utils/SeededRandom.ts
  function createSeededRandom(seed2) {
    let state = 2166136261;
    for (let i2 = 0; i2 < seed2.length; i2++) {
      state = Math.imul(state ^ seed2.charCodeAt(i2), 16777619);
    }
    return () => {
      state = state + 1831565813 | 0;
      let value = Math.imul(state ^ state >>> 15, 1 | state);
      value = value + Math.imul(value ^ value >>> 7, 61 | value) ^ value;
      return ((value ^ value >>> 14) >>> 0) / 4294967296;
    };
  }

  // js/services/GameFlowService.ts
  var GameFlowService = class {
    constructor(gamePlayService, layoutService, scoreService, recordsService, settingsService, challengeService, gameOverDelayMs) {
      this.gamePlayService = gamePlayService;
      this.layoutService = layoutService;
      this.scoreService = scoreService;
      this.recordsService = recordsService;
      this.settingsService = settingsService;
      this.challengeService = challengeService;
      this.setup = y(this.createLayoutSetup());
      this.runSetup = this.setup;
      gamePlayService.onMoveCompleted.add((result) => {
        if (!result.gameOver || !this.runInProgress) {
          return;
        }
        this.recordsService.submit(this.setup.value.recordId, this.scoreService.score.value);
        this.runInProgress = false;
        this.resultsTimer = setTimeout(() => {
          this.gamePlayService.clearBoard();
          this.state.value = "game-over" /* GameOver */;
        }, gameOverDelayMs);
      });
    }
    tileStatus = y("loading");
    state = y("menu" /* Menu */);
    gameState = this.state;
    setup;
    /** Setup of the current or latest run. */
    runSetup;
    /** Cleared when a run ends so it is only recorded once. */
    runInProgress = false;
    resultsTimer;
    /** Plays the selected layout with dominoes that differ every run. */
    play() {
      this.setup.value = this.createLayoutSetup();
      this.startOrShowGuide();
    }
    /** Plays today's challenge, which deals everyone the same dominoes. */
    playDaily() {
      this.setup.value = this.challengeService.getDaily();
      this.startOrShowGuide();
    }
    /** Opens the guide from the menu; continuing from it plays the selected layout. */
    showGuide() {
      this.setup.value = this.createLayoutSetup();
      this.state.value = "guide" /* Guide */;
    }
    /** The guide opens first when the player has never seen it. */
    startOrShowGuide() {
      if (this.settingsService.settings.value.guideSeen) {
        this.startGame();
      } else {
        this.state.value = "guide" /* Guide */;
      }
    }
    createLayoutSetup() {
      const layout = this.layoutService.selectedLayout.value;
      return { recordId: layout.definition.id, name: layout.definition.name, layout };
    }
    /** Starts a run with the current setup, so a finished challenge can be replayed. */
    startGame() {
      this.dismissGuide();
      clearTimeout(this.resultsTimer);
      const { layout, seed: seed2 } = this.setup.value;
      this.gamePlayService.newGame(layout, seed2 === void 0 ? void 0 : createSeededRandom(seed2));
      this.runInProgress = true;
      this.state.value = "playing" /* Playing */;
    }
    /** Holds the current run. A finished run waiting for its results cannot be paused. */
    pause() {
      if (this.state.value === "playing" /* Playing */ && this.runInProgress) {
        this.state.value = "paused" /* Paused */;
      }
    }
    resume() {
      if (this.state.value === "paused" /* Paused */) {
        this.state.value = "playing" /* Playing */;
      }
    }
    togglePause() {
      if (this.state.value === "paused" /* Paused */) {
        this.resume();
      } else {
        this.pause();
      }
    }
    /** Abandons the current run without recording it and starts the same setup again. */
    restart() {
      this.gamePlayService.clearBoard();
      this.startGame();
    }
    returnToMenu() {
      this.dismissGuide();
      clearTimeout(this.resultsTimer);
      this.runInProgress = false;
      this.gamePlayService.clearBoard();
      this.state.value = "menu" /* Menu */;
    }
    dismissGuide() {
      if (this.state.value === "guide" /* Guide */) {
        this.settingsService.set("guideSeen", true);
      }
    }
  };

  // js/utils/ServiceLocator.ts
  var ServiceLocator2 = class {
    services = /* @__PURE__ */ new Map();
    factories = /* @__PURE__ */ new Map();
    registerSingleton(key, instance) {
      this.services.set(key, instance);
    }
    registerTransient(key, factory) {
      this.factories.set(key, factory);
    }
    get(key) {
      const factory = this.factories.get(key);
      if (factory) {
        return factory();
      }
      const service = this.services.get(key);
      if (!service) {
        throw new Error(`Service not registered`);
      }
      return service;
    }
  };
  var serviceLocator = new ServiceLocator2();

  // js/components/tile-prefabs.ts
  var tile_prefabs_exports = {};
  __export(tile_prefabs_exports, {
    TilePrefabs: () => TilePrefabs
  });

  // js/config/TileDefinitions.ts
  var NATURE_TILES = [
    { id: "mushroom", name: "mushroom", prefab: "Tile_Mushroom" },
    { id: "leaf", name: "leaf", prefab: "Tile_Leaf" },
    { id: "raindrop", name: "raindrop", prefab: "Tile_Raindrop" },
    { id: "sunflower", name: "sunflower", prefab: "Tile_Sunflower" },
    { id: "berry", name: "berry", prefab: "Tile_Berry" },
    { id: "acorn", name: "acorn", prefab: "Tile_Acorn" },
    { id: "pine-cone", name: "pine cone", prefab: "Tile_Pinecone" },
    { id: "feather", name: "feather", prefab: "Tile_Feather" },
    { id: "strawberry", name: "strawberry", prefab: "Tile_Strawberry" },
    { id: "carrot", name: "carrot", prefab: "Tile_Carrot" },
    { id: "clover", name: "clover", prefab: "Tile_Clover" },
    { id: "lavender", name: "lavender", prefab: "Tile_Lavender" },
    { id: "pumpkin", name: "pumpkin", prefab: "Tile_Pumpkin" },
    { id: "daisy", name: "daisy", prefab: "Tile_Daisy" },
    { id: "poppy", name: "poppy", prefab: "Tile_Poppy" }
  ];
  var BLOCKED_TILE = { id: "rock", name: "rock", prefab: "Tile_Rock" };

  // js/utils/EWUtils.ts
  function rotationToDegrees(rotation) {
    return (6 - rotation) * 60;
  }
  var EWUtils = {
    rotationToDegrees
  };

  // js/components/tile-data.ts
  var tile_data_exports = {};
  __export(tile_data_exports, {
    TileData: () => TileData
  });
  var TileData = class extends Component3 {
    cell = "";
  };
  __publicField(TileData, "TypeName", "tile-data");
  __decorateClass([
    property.string()
  ], TileData.prototype, "cell", 2);

  // js/components/tile-prefabs.ts
  var SHADOW_RADII = [0.86, 1.2];
  var SHADOW_OPACITY = 0.5;
  var SHADOW_HEIGHT = 0.02;
  var TilePrefabs = class extends PrefabsBase {
    shadowMesh;
    PrefabBinName() {
      return "Tiles.bin";
    }
    async start() {
      if (!this.shadowMaterial) {
        throw new Error("tile-prefabs: missing shadowMaterial");
      }
      const flow = serviceLocator.get(GameFlowService);
      flow.tileStatus.value = "loading";
      try {
        await super.start();
        for (const name of ["Placeholder", BLOCKED_TILE.prefab, ...NATURE_TILES.map((tile) => tile.prefab)]) {
          if (!this.prefabs.findByName(name).length) {
            throw new Error(`tile-prefabs: missing ${name} in Tiles.bin`);
          }
        }
        flow.tileStatus.value = "ready";
      } catch (error) {
        flow.tileStatus.value = "failed";
        throw error;
      }
    }
    /** Spawns an interactive drop target for a board cell. */
    spawnPlaceholder(parent, cell) {
      const object = this.spawn("Placeholder", null, false);
      if (!object) {
        throw new Error("tile-prefabs: cannot spawn Placeholder");
      }
      object.parent = parent;
      const collider = object.getComponent(PhysXComponent);
      if (!collider) {
        throw new Error("tile-prefabs: Placeholder has no collider");
      }
      collider.extents = object.getScalingWorld();
      object.addComponent(TileData, { cell });
      wlUtils.setActive(object, true);
      return object;
    }
    /** Spawns the stone that fills a blocked cell. It has no collider, so cursors ignore it. */
    spawnBlocker(parent) {
      const object = this.spawn(BLOCKED_TILE.prefab);
      if (!object) {
        throw new Error(`tile-prefabs: cannot spawn ${BLOCKED_TILE.prefab}`);
      }
      object.parent = parent;
      object.setScalingLocal([1, 0.35, 1]);
      return object;
    }
    /** Spawns a tile with a contact shadow. A lifted tile leaves `grounded` off and places its shadow separately. */
    spawnTile(kind, parent, direction2, grounded = true) {
      const definition = NATURE_TILES.find((tile) => tile.id === kind);
      const object = definition && this.spawn(definition.prefab);
      if (!object) {
        throw new Error(`tile-prefabs: cannot spawn ${kind}`);
      }
      object.parent = parent;
      this.rotateTile(object, direction2);
      if (grounded) {
        this.spawnShadow(object);
      }
      return object;
    }
    spawnShadow(parent) {
      const object = this.engine.scene.addObject(parent);
      this.shadowMesh ??= this.createShadowMesh();
      object.addComponent(MeshComponent, { mesh: this.shadowMesh, material: this.shadowMaterial });
      object.setPositionLocal([0, SHADOW_HEIGHT, 0]);
      return object;
    }
    rotateTile(object, direction2) {
      object.setRotationLocal(quat_exports.fromEuler(quat_exports.create(), 0, EWUtils.rotationToDegrees(direction2), 0));
    }
    /** A hexagon fan with a soft rim, so one shared mesh gives blurred shadows without a texture. */
    createShadowMesh() {
      const positions = [0, 0, 0];
      const colors = [0, 0, 0, SHADOW_OPACITY];
      const indices = [];
      SHADOW_RADII.forEach((radius, ring) => {
        for (let corner = 0; corner < 6; corner++) {
          const angle3 = (corner + 0.5) * Math.PI / 3;
          positions.push(Math.cos(angle3) * radius, 0, Math.sin(angle3) * radius);
          colors.push(0, 0, 0, ring ? 0 : SHADOW_OPACITY);
        }
      });
      for (let corner = 0; corner < 6; corner++) {
        const inner = 1 + corner;
        const nextInner = 1 + (corner + 1) % 6;
        indices.push(0, nextInner, inner);
        indices.push(inner, nextInner, inner + 6, nextInner, nextInner + 6, inner + 6);
      }
      const mesh = this.engine.meshes.create({
        vertexCount: positions.length / 3,
        indexData: new Uint16Array(indices),
        indexType: MeshIndexType.UnsignedShort
      });
      mesh.attribute(MeshAttribute.Position)?.set(0, positions);
      mesh.attribute(MeshAttribute.Color)?.set(0, colors);
      mesh.update();
      return mesh;
    }
  };
  __publicField(TilePrefabs, "TypeName", "tile-prefabs");
  __publicField(TilePrefabs, "InheritProperties", true);
  __decorateClass([
    property.material({ required: true })
  ], TilePrefabs.prototype, "shadowMaterial", 2);

  // js/components/guide-example.ts
  var LIFTED = 0.6;
  var EXAMPLE = [
    { kind: "leaf", cell: new HexagonTile(0, 2, -2), height: 0 },
    { kind: "leaf", cell: new HexagonTile(1, 1, -2), height: 0 },
    { kind: "leaf", cell: new HexagonTile(2, 0, -2), height: LIFTED },
    { kind: "berry", cell: new HexagonTile(3, -1, -2), height: LIFTED }
  ];
  var GuideExample = class extends Component3 {
    tiles = [];
    unsubscribe;
    start() {
      const prefabs = this.tilePrefabsObject?.getComponent(TilePrefabs);
      if (!prefabs) {
        throw new Error("guide-example: missing TilePrefabs component");
      }
      this.tilePrefabs = prefabs;
    }
    onActivate() {
      this.unsubscribe = serviceLocator.get(GameFlowService).gameState.subscribe(this.onStateChanged);
    }
    onDeactivate() {
      this.unsubscribe?.();
      this.clear();
    }
    clear() {
      for (const tile of this.tiles) {
        if (!tile.isDestroyed) {
          tile.destroy();
        }
      }
      this.tiles = [];
    }
    onStateChanged = (state) => {
      this.clear();
      if (state !== "guide" /* Guide */) {
        return;
      }
      this.tiles = EXAMPLE.map(({ kind, cell, height }) => {
        const tile = this.tilePrefabs.spawnTile(kind, this.object, 0);
        const { x: x2, y: y2 } = cell.to2D();
        tile.setPositionLocal([x2, height, y2]);
        return tile;
      });
    };
  };
  __publicField(GuideExample, "TypeName", "guide-example");
  __decorateClass([
    property.object({ required: true })
  ], GuideExample.prototype, "tilePrefabsObject", 2);

  // js/components/hex-grid.ts
  var hex_grid_exports = {};
  __export(hex_grid_exports, {
    HexGrid: () => HexGrid
  });

  // js/utils/Events.ts
  var EventEmitter = class {
    listeners = [];
    /**
     * Register a listener.
     *
     * @param listener - Listener to add.
     */
    wrapperMap = /* @__PURE__ */ new Map();
    add(listener) {
      this.listeners.push(listener);
      this.wrapperMap.set(listener, listener);
    }
    /**
     * Register a listener that will only be called if the predicate returns true.
     *
     * @param predicate - Predicate function to filter.
     * @param listener - Listener to add.
     *
     * @example
     * ```ts
     * const e = new EventEmitter<[number, string]>();
     * e.addFiltered((id, name) => id > 0, (id, name) => console.log(id, name));
     * e.emit(0, 'alice'); // not logged
     * e.emit(1, 'bob'); // logged
     * ```
     */
    addFiltered(predicate, listener) {
      const wrapper = (...data) => {
        if (predicate(...data))
          listener(...data);
      };
      this.listeners.push(wrapper);
      this.wrapperMap.set(listener, wrapper);
      return () => {
        this.remove(listener);
      };
    }
    /**
     * Remove a previously registered listener.
     *
     * @param listener - Listener to remove.
     */
    remove(listener) {
      const wrapper = this.wrapperMap.get(listener) ?? listener;
      this.listeners = this.listeners.filter((l2) => l2 !== wrapper);
      this.wrapperMap.delete(listener);
    }
    /**
     * Emit an event to all registered listeners.
     *
     * @param data - Spread arguments forwarded to each listener.
     *
     * @example
     * ```ts
     * const e = new EventEmitter<[number, string]>();
     * e.add((id, name) => console.log(id, name));
     *
     * e.emit(1, 'alice'); // logs: 1 alice
     * ```
     */
    emit(...data) {
      this.listeners.forEach((listener) => listener(...data));
    }
    /**
     * Remove all listeners.
     */
    clear() {
      this.listeners.length = 0;
    }
  };

  // js/services/GamePlayService.ts
  var GamePlayService = class {
    constructor(dominoService, scoreService, gameModel, matchSize) {
      this.dominoService = dominoService;
      this.scoreService = scoreService;
      this.gameModel = gameModel;
      this.matchSize = matchSize;
    }
    onBoardCleared = new EventEmitter();
    onBoardCreated = new EventEmitter();
    /** Published once per legal move, after placement, removal, scoring and the end check. */
    onMoveCompleted = new EventEmitter();
    /** Published whenever the current or next piece changes; `undefined` means no run is active. */
    onQueueChanged = new EventEmitter();
    onPieceRotated = new EventEmitter();
    pieces;
    get queue() {
      return this.pieces;
    }
    getBoard() {
      return this.gameModel.snapshot();
    }
    getCell(key) {
      return this.gameModel.getCell(key);
    }
    clearBoard() {
      this.pieces = void 0;
      this.gameModel.clear();
      this.onBoardCleared.emit();
      this.onQueueChanged.emit(void 0);
    }
    newGame(layout, random4 = Math.random) {
      this.clearBoard();
      this.scoreService.clearScore();
      for (const { q, r: r2, blocked } of layout.cells) {
        this.gameModel.addCell(q, -q - r2, r2, blocked);
      }
      this.onBoardCreated.emit();
      this.dominoService.startSequence(random4);
      this.pieces = { current: this.dominoService.nextPiece(), next: this.dominoService.nextPiece() };
      this.onQueueChanged.emit(this.pieces);
    }
    /** Returns the two cells the current piece would occupy from this anchor, or nothing if the move is illegal. */
    getPlacement(anchor) {
      if (!this.pieces) {
        return;
      }
      return this.findPair(anchor, this.pieces.current.direction);
    }
    /** Describes both landing cells from this anchor, legal or not, so the player can see what is in the way. */
    getTargets(anchor) {
      const first = this.gameModel.getCell(anchor);
      if (!this.pieces || !first) {
        return;
      }
      const { x: x2, y: y2, z } = first.neighbors()[this.pieces.current.direction];
      return [this.toTarget(first), this.toTarget(new HexagonTile(x2, y2, z))];
    }
    toTarget(cell) {
      if (!this.gameModel.getCell(cell.id)) {
        return { cell, status: "outside" };
      }
      if (this.gameModel.isBlocked(cell.id)) {
        return { cell, status: "blocked" };
      }
      return { cell, status: this.gameModel.isFree(cell.id) ? "free" : "taken" };
    }
    findPair(anchor, direction2) {
      const first = this.gameModel.getCell(anchor);
      if (!first || !this.gameModel.isFree(anchor)) {
        return;
      }
      const { x: x2, y: y2, z } = first.neighbors()[direction2];
      const second = this.gameModel.getCellAt(x2, y2, z);
      if (second && this.gameModel.isFree(second.id)) {
        return [first, second];
      }
    }
    hasLegalMove() {
      return this.gameModel.getCells().some((cell) => {
        for (let direction2 = 0; direction2 < 6; direction2++) {
          if (this.findPair(cell.id, direction2)) {
            return true;
          }
        }
        return false;
      });
    }
    placePiece(anchor) {
      const pair = this.getPlacement(anchor);
      if (!pair || !this.pieces) {
        return false;
      }
      const { current: piece, next } = this.pieces;
      const placed = pair.map(
        (cell, index) => ({
          cell: cell.id,
          kind: index === 0 ? piece.first : piece.second,
          pieceId: piece.id,
          direction: piece.direction
        })
      );
      for (const tile of placed) {
        this.gameModel.place(tile);
      }
      const groups = [this.collectMatchingGroup(pair[0], piece.first)];
      if (piece.first !== piece.second) {
        groups.push(this.collectMatchingGroup(pair[1], piece.second));
      }
      const matched = groups.filter((group) => group.cells.length >= this.matchSize);
      const removed = matched.flatMap((group) => group.cells);
      for (const key of removed) {
        this.gameModel.remove(key);
      }
      const cleared = this.gameModel.tileCount === 0;
      const gameOver = !this.hasLegalMove();
      const score = this.scoreService.scoreTurn(
        matched.map((group) => group.cells.length),
        cleared
      );
      this.pieces = gameOver ? void 0 : { current: next, next: this.dominoService.nextPiece() };
      this.onMoveCompleted.emit({ piece, placed, matched, removed, score, cleared, gameOver });
      this.onQueueChanged.emit(this.pieces);
      return true;
    }
    rotatePreviewTileCounterClockwise() {
      this.rotate(-1);
    }
    rotatePreviewTileClockwise() {
      this.rotate(1);
    }
    rotate(step) {
      if (!this.pieces) {
        return;
      }
      const current = { ...this.pieces.current, direction: (this.pieces.current.direction + step + 6) % 6 };
      this.pieces = { ...this.pieces, current };
      this.onPieceRotated.emit(current);
    }
    collectMatchingGroup(start, kind) {
      const cells = /* @__PURE__ */ new Set([start.id]);
      const pending = [start];
      for (const cell of pending) {
        for (const { x: x2, y: y2, z } of cell.neighbors()) {
          const neighbor = this.gameModel.getCellAt(x2, y2, z);
          if (neighbor && !cells.has(neighbor.id) && this.gameModel.getTile(neighbor.id)?.kind === kind) {
            cells.add(neighbor.id);
            pending.push(neighbor);
          }
        }
      }
      return { kind, cells: [...cells] };
    }
  };

  // js/services/SettingsService.ts
  var STORAGE_KEY = "element-weaver.settings";
  var SettingsService = class {
    constructor(openStorage, defaults) {
      this.openStorage = openStorage;
      this.current = y({ ...defaults, ...this.read(defaults) });
      this.settings = this.current;
    }
    settings;
    current;
    set(key, value) {
      if (this.current.value[key] === value) {
        return;
      }
      this.current.value = { ...this.current.value, [key]: value };
      try {
        this.openStorage().setItem(STORAGE_KEY, JSON.stringify(this.current.value));
      } catch (error) {
        console.warn("SettingsService: could not save settings", error);
      }
    }
    toggle(key) {
      this.set(key, !this.current.value[key]);
    }
    read(defaults) {
      try {
        const data = JSON.parse(this.openStorage().getItem(STORAGE_KEY) ?? "{}");
        if (typeof data !== "object" || data === null) {
          return {};
        }
        return Object.fromEntries(
          Object.entries(data).filter(([key, value]) => key in defaults && typeof value === "boolean")
        );
      } catch {
        return {};
      }
    }
  };

  // js/components/hex-grid.ts
  var SETTLE_HEIGHT = 0.25;
  var SETTLE_SECONDS = 0.15;
  var HexGrid = class extends Component3 {
    hexTiles = /* @__PURE__ */ new Map();
    /** Drop targets and blocked terrain; both stay for the whole run. */
    cellObjects = [];
    settling = [];
    get gamePlayService() {
      return serviceLocator.get(GamePlayService);
    }
    static onRegister(engine) {
      engine.registerComponent(TileData);
      engine.registerComponent(SelfDestruct);
    }
    start() {
      const prefabs = this.tilePrefabsObject?.getComponent(TilePrefabs);
      if (!prefabs) {
        throw new Error("hex-grid: missing TilePrefabs component");
      }
      this.tilePrefabs = prefabs;
    }
    onActivate() {
      this.gamePlayService.onBoardCleared.add(this.clear);
      this.gamePlayService.onBoardCreated.add(this.render);
      this.gamePlayService.onMoveCompleted.add(this.onMoveCompleted);
      this.render();
    }
    onDeactivate() {
      this.gamePlayService.onBoardCleared.remove(this.clear);
      this.gamePlayService.onBoardCreated.remove(this.render);
      this.gamePlayService.onMoveCompleted.remove(this.onMoveCompleted);
    }
    update(dt) {
      for (const tile of this.settling) {
        tile.elapsed += dt;
        if (!tile.object.isDestroyed) {
          const remaining = Math.max(0, 1 - tile.elapsed / SETTLE_SECONDS);
          tile.object.setPositionLocal([tile.x, SETTLE_HEIGHT * remaining * remaining, tile.z]);
        }
      }
      if (this.settling.length) {
        this.settling = this.settling.filter(({ elapsed }) => elapsed < SETTLE_SECONDS);
      }
    }
    clear = () => {
      this.settling = [];
      for (const object of [...this.hexTiles.values(), ...this.cellObjects]) {
        if (!object.isDestroyed) {
          object.destroy();
        }
      }
      this.hexTiles.clear();
      this.cellObjects.length = 0;
    };
    render = () => {
      this.clear();
      const board = this.gamePlayService.getBoard();
      for (const cell of board.cells) {
        const object = board.blocked.has(cell.id) ? this.tilePrefabs.spawnBlocker(this.object) : this.tilePrefabs.spawnPlaceholder(this.object, cell.id);
        const pos = cell.to2D();
        object.setPositionLocal([pos.x, 0, pos.y]);
        this.cellObjects.push(object);
      }
      for (const tile of board.tiles) {
        this.spawnTile(tile);
      }
    };
    onMoveCompleted = (result) => {
      const steady = serviceLocator.get(SettingsService).settings.value.reducedMotion;
      for (const tile of result.placed) {
        const object = this.spawnTile(tile);
        if (!steady) {
          const [x2, , z] = object.getPositionLocal();
          object.setPositionLocal([x2, SETTLE_HEIGHT, z]);
          this.settling.push({ object, x: x2, z, elapsed: 0 });
        }
      }
      result.removed.forEach((cell, index) => {
        this.hexTiles.get(cell)?.addComponent(SelfDestruct, { lifeTime: 0.2 + index * 0.1 });
      });
    };
    spawnTile(tile) {
      const position = this.gamePlayService.getCell(tile.cell)?.to2D();
      if (!position) {
        throw new Error(`hex-grid: missing cell ${tile.cell}`);
      }
      const previous = this.hexTiles.get(tile.cell);
      if (previous && !previous.isDestroyed) {
        previous.destroy();
      }
      const object = this.tilePrefabs.spawnTile(tile.kind, this.object, tile.direction);
      object.addComponent(TileData, { cell: tile.cell });
      object.setPositionLocal([position.x, 0, position.y]);
      this.hexTiles.set(tile.cell, object);
      return object;
    }
  };
  __publicField(HexGrid, "TypeName", "hex-grid");
  __decorateClass([
    property.object({ required: true })
  ], HexGrid.prototype, "tilePrefabsObject", 2);

  // js/components/input-helper.ts
  var input_helper_exports = {};
  __export(input_helper_exports, {
    InputHelper: () => InputHelper
  });

  // js/services/InputModeService.ts
  var InputModeService = class {
    current = y("mouse");
    inputMode = this.current;
    setInputMode(mode) {
      this.current.value = mode;
    }
  };

  // js/services/TilePlayService.ts
  var TilePlayService = class {
    constructor(gamePlayService, gameFlowService, tileInteractionService, timing) {
      this.gamePlayService = gamePlayService;
      this.gameFlowService = gameFlowService;
      this.timing = timing;
      tileInteractionService.onCellClick.add(this.onCellClick);
      gamePlayService.onMoveCompleted.add(this.onMoveCompleted);
      gamePlayService.onBoardCreated.add(() => this.lockedUntil = 0);
    }
    lockedUntil = 0;
    /** Turns the current domino one step. This stays available during the lock because it cannot commit a move. */
    rotate(clockwise) {
      if (!this.isPlaying()) {
        return;
      }
      if (clockwise) {
        this.gamePlayService.rotatePreviewTileClockwise();
      } else {
        this.gamePlayService.rotatePreviewTileCounterClockwise();
      }
    }
    isPlaying() {
      return this.gameFlowService.gameState.value === "playing" /* Playing */;
    }
    onCellClick = (cell) => {
      if (this.isPlaying() && performance.now() >= this.lockedUntil) {
        this.gamePlayService.placePiece(cell);
      }
    };
    onMoveCompleted = ({ matched }) => {
      const { placementLockMs, matchBaseLockMs, matchComboLockMs, maxMatchLockMs } = this.timing;
      const lock = matched.length ? Math.min(matchBaseLockMs + (matched.length - 1) * matchComboLockMs, maxMatchLockMs) : placementLockMs;
      this.lockedUntil = performance.now() + lock;
    };
  };

  // js/components/input-helper.ts
  var InputHelper = class extends Component3 {
    leftControllerObject;
    rightControllerObject;
    stickDeadzoneThreshold = 0.1;
    stickTriggerThreshold = 0.8;
    mouseTriggerThreshold = 1;
    rotation = vec3_exports.create();
    canRotateFromStick = true;
    pauseButtonHeld = false;
    coarsePointer = window.matchMedia("(pointer: coarse)");
    start() {
      this.leftInput = this.leftControllerObject.getComponent(InputComponent);
      this.rightInput = this.rightControllerObject.getComponent(InputComponent);
    }
    update(dt) {
      serviceLocator.get(InputModeService).setInputMode(this.detectInputMode());
      vec3_exports.zero(this.rotation);
      const { leftHandedRotation } = serviceLocator.get(SettingsService).settings.value;
      const input = leftHandedRotation ? this.leftInput : this.rightInput;
      const axes = input.xrInputSource?.gamepad?.axes;
      if (axes && (Math.abs(axes[2]) > this.stickDeadzoneThreshold || Math.abs(axes[3]) > this.stickDeadzoneThreshold)) {
        this.rotation[0] = axes[2];
        this.rotation[2] = axes[3];
      }
      this.handleStickRotation(this.rotation[0]);
      this.handlePauseButton();
    }
    onActivate() {
      this.engine.canvas.addEventListener("wheel", this.onMouseScroll);
      window.addEventListener("keydown", this.onKeyDown);
    }
    onDeactivate() {
      this.engine.canvas.removeEventListener("wheel", this.onMouseScroll);
      window.removeEventListener("keydown", this.onKeyDown);
    }
    detectInputMode() {
      const session = this.engine.xr?.session;
      if (session) {
        return [...session.inputSources].some((source) => source.hand) ? "hands" : "controllers";
      }
      return this.coarsePointer.matches ? "touch" : "mouse";
    }
    /** B or Y on either controller pauses and resumes. */
    handlePauseButton() {
      const pressed = [this.leftInput, this.rightInput].some(
        (input) => input.xrInputSource?.gamepad?.buttons[5]?.pressed
      );
      if (pressed && !this.pauseButtonHeld) {
        serviceLocator.get(GameFlowService).togglePause();
      }
      this.pauseButtonHeld = pressed;
    }
    handleStickRotation(rotationValue) {
      if (Math.abs(rotationValue) <= this.stickDeadzoneThreshold) {
        this.canRotateFromStick = true;
        return;
      }
      if (!this.canRotateFromStick || Math.abs(rotationValue) < this.stickTriggerThreshold) {
        return;
      }
      this.rotate(rotationValue < 0);
      this.canRotateFromStick = false;
    }
    rotate(counterClockwise) {
      serviceLocator.get(TilePlayService).rotate(!counterClockwise);
    }
    onKeyDown = (event) => {
      if (event.code === "Escape" && !event.repeat) {
        serviceLocator.get(GameFlowService).togglePause();
        return;
      }
      if (event.code !== "Space" || event.defaultPrevented || serviceLocator.get(GameFlowService).gameState.value !== "playing" /* Playing */) {
        return;
      }
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select"))) {
        return;
      }
      event.preventDefault();
      if (event.repeat) {
        return;
      }
      this.rotate(false);
    };
    // Maybe something like this
    onMouseScroll = (event) => {
      if (Math.abs(event.deltaY) < this.mouseTriggerThreshold) {
        return;
      }
      this.rotate(event.deltaY < 0);
    };
  };
  __publicField(InputHelper, "TypeName", "input-helper");
  __decorateClass([
    property.object({ required: true })
  ], InputHelper.prototype, "leftControllerObject", 2);
  __decorateClass([
    property.object({ required: true })
  ], InputHelper.prototype, "rightControllerObject", 2);
  __decorateClass([
    property.float(0.1)
  ], InputHelper.prototype, "stickDeadzoneThreshold", 2);
  __decorateClass([
    property.float(0.8)
  ], InputHelper.prototype, "stickTriggerThreshold", 2);
  __decorateClass([
    property.float(1)
  ], InputHelper.prototype, "mouseTriggerThreshold", 2);

  // js/components/move-feedback.ts
  var move_feedback_exports = {};
  __export(move_feedback_exports, {
    MoveFeedback: () => MoveFeedback
  });

  // js/services/TileInteractionService.ts
  var TileInteractionService = class {
    constructor(gamePlayService) {
      this.gamePlayService = gamePlayService;
      gamePlayService.onBoardCleared.add(this.clear);
      gamePlayService.onMoveCompleted.add(this.onMoveCompleted);
    }
    onCellClick = new EventEmitter();
    currentHoveredTile = y(null);
    /** Cursor that made the latest accepted click, so feedback can go to the matching hand. */
    lastClickCursor;
    hovered = /* @__PURE__ */ new Map();
    clear = () => {
      this.hovered.clear();
      this.currentHoveredTile.value = null;
    };
    onMoveCompleted = (result) => {
      if (result.gameOver) {
        this.clear();
      }
    };
    emitTileHover(cell, cursor) {
      const tile = this.gamePlayService.getCell(cell);
      if (tile) {
        this.hovered.delete(cursor);
        this.hovered.set(cursor, tile);
        this.currentHoveredTile.value = tile;
      }
    }
    emitTileClick(cell, cursor) {
      if (this.hovered.get(cursor)?.id === cell && this.currentHoveredTile.value?.id === cell) {
        this.lastClickCursor = cursor;
        this.onCellClick.emit(cell);
      }
    }
    emitTileUnhover(cell, cursor) {
      if (this.hovered.get(cursor)?.id === cell) {
        this.hovered.delete(cursor);
        this.currentHoveredTile.value = [...this.hovered.values()].at(-1) ?? null;
      }
    }
  };

  // js/utils/CuePlayer.ts
  var CuePlayer = class {
    context;
    /** A low wooden knock. */
    playPlacement() {
      this.play("triangle", [
        { frequency: 196, delay: 0, duration: 0.09, volume: 0.25 },
        { frequency: 98, delay: 0, duration: 0.14, volume: 0.25 }
      ]);
    }
    /** Two rising notes per matched group. */
    playMatch(groups) {
      const notes = [523.25, 659.25, 783.99, 1046.5].slice(0, 2 * groups);
      this.play(
        "sine",
        notes.map((frequency, index) => ({ frequency, delay: 0.12 + index * 0.09, duration: 0.3, volume: 0.14 }))
      );
    }
    /** A slower held chord, clearly longer than a match. */
    playBoardCleared() {
      this.play(
        "sine",
        [392, 523.25, 659.25, 783.99].map((frequency, index) => ({
          frequency,
          delay: 0.5 + index * 0.14,
          duration: 1.1,
          volume: 0.1
        }))
      );
    }
    play(type, notes) {
      if (!this.context) {
        if (typeof AudioContext === "undefined") {
          return;
        }
        this.context = new AudioContext();
      }
      const context = this.context;
      void context.resume().catch(() => void 0);
      for (const { frequency, delay, duration, volume } of notes) {
        const start = context.currentTime + delay;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(volume, start + 8e-3);
        gain.gain.exponentialRampToValueAtTime(1e-4, start + duration);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + duration);
      }
    }
  };

  // js/components/move-feedback.ts
  var MoveFeedback = class extends Component3 {
    cues = new CuePlayer();
    onActivate() {
      serviceLocator.get(GamePlayService).onMoveCompleted.add(this.onMoveCompleted);
    }
    onDeactivate() {
      serviceLocator.get(GamePlayService).onMoveCompleted.remove(this.onMoveCompleted);
    }
    onMoveCompleted = (result) => {
      const { sound, haptics } = serviceLocator.get(SettingsService).settings.value;
      const groups = result.matched.length;
      if (sound) {
        this.cues.playPlacement();
        if (groups) {
          this.cues.playMatch(groups);
        }
        if (result.cleared) {
          this.cues.playBoardCleared();
        }
      }
      const cursor = serviceLocator.get(TileInteractionService).lastClickCursor;
      if (haptics && cursor instanceof Component3) {
        hapticFeedback(cursor.object, groups ? 0.6 : 0.3, groups ? 120 : 40);
      }
    };
  };
  __publicField(MoveFeedback, "TypeName", "move-feedback");

  // js/components/pause-button.ts
  var pause_button_exports = {};
  __export(pause_button_exports, {
    PauseButton: () => PauseButton
  });
  var RADIUS = 0.75;
  var SEGMENTS = 24;
  var EXTENTS = [RADIUS, 0.2, RADIUS];
  var PauseButton = class extends Component3 {
    target;
    collider;
    unsubscribeState;
    static onRegister(engine) {
      engine.registerComponent(CursorTarget);
    }
    start() {
      if (!this.material) {
        throw new Error("pause-button: missing material");
      }
      const face = Array.from({ length: SEGMENTS }, (_2, index) => {
        const angle3 = index / SEGMENTS * Math.PI * 2;
        return [Math.cos(angle3) * RADIUS, -Math.sin(angle3) * RADIUS];
      });
      this.addShape([face], 0, [0.98, 0.96, 0.92, 1]);
      const bars = [-0.2, 0.2].map((x2) => [
        [x2 - 0.1, -0.32],
        [x2 - 0.1, 0.32],
        [x2 + 0.1, 0.32],
        [x2 + 0.1, -0.32]
      ]);
      this.addShape(bars, 0.02, [0.22, 0.2, 0.34, 1]);
      this.target = this.object.addComponent(CursorTarget);
      const scaling = this.object.getScalingWorld();
      this.collider = this.object.addComponent(PhysXComponent, {
        shape: Shape.Box,
        extents: EXTENTS.map((extent, axis) => extent * scaling[axis]),
        static: true,
        active: false
      });
    }
    onActivate() {
      this.target?.onClick.add(this.pause);
      this.unsubscribeState = serviceLocator.get(GameFlowService).gameState.subscribe(this.onStateChanged);
    }
    onDeactivate() {
      this.target?.onClick.remove(this.pause);
      this.unsubscribeState?.();
    }
    pause = () => {
      serviceLocator.get(GameFlowService).pause();
    };
    onStateChanged = (state) => {
      const visible = state === "playing" /* Playing */;
      this.object.setScalingLocal(visible ? [1, 1, 1] : [0, 0, 0]);
      if (this.collider) {
        this.collider.active = visible;
      }
    };
    /** Adds flat convex polygons, listed counterclockwise seen from above. */
    addShape(polygons, height, color) {
      const positions = [];
      const indices = [];
      for (const polygon of polygons) {
        const base = positions.length / 3;
        polygon.forEach(([x2, z]) => positions.push(x2, height, z));
        for (let i2 = 1; i2 < polygon.length - 1; i2++) {
          indices.push(base, base + i2, base + i2 + 1);
        }
      }
      const mesh = this.engine.meshes.create({
        vertexCount: positions.length / 3,
        indexData: new Uint16Array(indices),
        indexType: MeshIndexType.UnsignedShort
      });
      mesh.attribute(MeshAttribute.Position)?.set(0, positions);
      mesh.update();
      const material = this.material.clone();
      if (!material) {
        throw new Error("pause-button: cannot clone material");
      }
      material.color = color;
      this.object.addComponent(MeshComponent, { mesh, material });
    }
  };
  __publicField(PauseButton, "TypeName", "pause-button");
  __decorateClass([
    property.material({ required: true })
  ], PauseButton.prototype, "material", 2);

  // js/components/placement-cue.ts
  var placement_cue_exports = {};
  __export(placement_cue_exports, {
    PlacementCue: () => PlacementCue
  });
  var BAR_WIDTH = 0.1;
  var BACKING = 0.05;
  var RIM_RADIUS = 0.84;
  var CROSS_SIZE = 0.32;
  var CORNERS = [0, 1, 2, 3, 4, 5].map((index) => {
    const angle3 = (index + 0.5) * Math.PI / 3;
    return [Math.cos(angle3) * RIM_RADIUS, Math.sin(angle3) * RIM_RADIUS];
  });
  function createRim(gap) {
    return CORNERS.flatMap((start, index) => {
      const end = CORNERS[(index + 1) % 6];
      const at = (share) => [
        start[0] + (end[0] - start[0]) * share,
        start[1] + (end[1] - start[1]) * share
      ];
      return gap ? [
        { from: start, to: at((1 - gap) / 2) },
        { from: at((1 + gap) / 2), to: end }
      ] : [{ from: start, to: end }];
    });
  }
  var CROSS = [
    { from: [-CROSS_SIZE, -CROSS_SIZE], to: [CROSS_SIZE, CROSS_SIZE] },
    { from: [-CROSS_SIZE, CROSS_SIZE], to: [CROSS_SIZE, -CROSS_SIZE] }
  ];
  var OBSTRUCTED = [...createRim(0.4), ...CROSS];
  var SHAPES = {
    free: { bars: createRim(0), height: 0.06 },
    landing: { bars: createRim(0), height: 0.06 },
    taken: { bars: OBSTRUCTED, height: 0.46 },
    blocked: { bars: OBSTRUCTED, height: 0.34 },
    // Beyond the edge only the cross is drawn, so it never looks like an extra space.
    outside: { bars: CROSS, height: 0.12 }
  };
  var PlacementCue = class extends Component3 {
    /** One object per shape for each half of the domino. */
    halves = [];
    unsubscribeHover;
    get gameplay() {
      return serviceLocator.get(GamePlayService);
    }
    start() {
      if (!this.material) {
        throw new Error("placement-cue: missing material");
      }
      const light = this.createMaterial([0.98, 0.96, 0.92, 1]);
      const dark = this.createMaterial([0.22, 0.2, 0.34, 1]);
      const gold = this.createMaterial([1, 0.93, 0.6, 1]);
      const amber = this.createMaterial([0.86, 0.66, 0.26, 1]);
      const shapes = Object.entries(SHAPES).map(([name, { bars }]) => ({
        name,
        front: this.createMesh(bars, 0, 0.02),
        back: this.createMesh(bars, BACKING, 0)
      }));
      this.halves = [0, 1].map(() => {
        const objects = shapes.map(({ name, front, back }) => {
          const object = this.engine.scene.addObject(this.object);
          const legal = name === "landing";
          object.addComponent(MeshComponent, { mesh: back, material: legal ? amber : dark });
          object.addComponent(MeshComponent, { mesh: front, material: legal ? gold : light });
          return [name, object];
        });
        return Object.fromEntries(objects);
      });
      this.hide();
    }
    onActivate() {
      this.gameplay.onQueueChanged.add(this.hide);
      this.gameplay.onPieceRotated.add(this.refresh);
      this.unsubscribeHover = serviceLocator.get(TileInteractionService).currentHoveredTile.subscribe(this.refresh);
    }
    onDeactivate() {
      this.gameplay.onQueueChanged.remove(this.hide);
      this.gameplay.onPieceRotated.remove(this.refresh);
      this.unsubscribeHover?.();
      this.hide();
    }
    /** Also runs after each move: the pointer still rests on the tile just placed, which is not a mistake. */
    hide = () => {
      for (const half of this.halves) {
        for (const object of Object.values(half)) {
          object.setScalingLocal([0, 0, 0]);
        }
      }
    };
    refresh = () => {
      this.hide();
      const anchor = serviceLocator.get(TileInteractionService).currentHoveredTile.value;
      const targets = anchor && this.gameplay.getTargets(anchor.id);
      if (!anchor || !targets) {
        return;
      }
      const legal = targets.every(({ status }) => status === "free");
      targets.forEach(({ cell, status }, index) => {
        const { x: x2, y: y2 } = this.getPosition(anchor, cell, status === "outside");
        const shape = legal ? "landing" : status;
        const object = this.halves[index][shape];
        object.setPositionLocal([x2, SHAPES[shape].height, y2]);
        object.setScalingLocal([1, 1, 1]);
      });
    };
    /** A half beyond the board is marked on the edge it crosses. */
    getPosition(anchor, cell, outside) {
      const target = cell.to2D();
      if (!outside) {
        return target;
      }
      const origin = anchor.to2D();
      return { x: (origin.x + target.x) / 2, y: (origin.y + target.y) / 2 };
    }
    createMaterial(color) {
      const material = this.material.clone();
      if (!material) {
        throw new Error("placement-cue: cannot clone material");
      }
      material.color = color;
      return material;
    }
    createMesh(bars, grow, y2) {
      const positions = [];
      const indices = [];
      for (const { from, to } of bars) {
        const length6 = Math.hypot(to[0] - from[0], to[1] - from[1]);
        const direction2 = [(to[0] - from[0]) / length6, (to[1] - from[1]) / length6];
        const side = BAR_WIDTH / 2 + grow;
        const base = positions.length / 3;
        for (const [end, along, across] of [
          [from, -side, -side],
          [from, -side, side],
          [to, side, side],
          [to, side, -side]
        ]) {
          positions.push(
            end[0] + direction2[0] * along - direction2[1] * across,
            y2,
            end[1] + direction2[1] * along + direction2[0] * across
          );
        }
        indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
      const mesh = this.engine.meshes.create({
        vertexCount: positions.length / 3,
        indexData: new Uint16Array(indices),
        indexType: MeshIndexType.UnsignedShort
      });
      mesh.attribute(MeshAttribute.Position)?.set(0, positions);
      mesh.update();
      return mesh;
    }
  };
  __publicField(PlacementCue, "TypeName", "placement-cue");
  __decorateClass([
    property.material({ required: true })
  ], PlacementCue.prototype, "material", 2);

  // js/components/table-height.ts
  var table_height_exports = {};
  __export(table_height_exports, {
    TableHeight: () => TableHeight
  });
  var TableHeight = class extends Component3 {
    standingOffset = 0.3;
    unsubscribe;
    onActivate() {
      this.engine.onXRSessionStart.add(this.apply);
      this.engine.onXRSessionEnd.add(this.apply);
      this.unsubscribe = serviceLocator.get(SettingsService).settings.subscribe(this.apply);
    }
    onDeactivate() {
      this.engine.onXRSessionStart.remove(this.apply);
      this.engine.onXRSessionEnd.remove(this.apply);
      this.unsubscribe?.();
    }
    apply = () => {
      const raised = !!this.engine.xr && serviceLocator.get(SettingsService).settings.value.standingTable;
      const height = raised ? this.standingOffset : 0;
      if (Math.abs(this.object.getPositionLocal()[1] - height) < 1e-3) {
        return;
      }
      this.object.setPositionLocal([0, height, 0]);
      this.refreshStaticColliders(this.object);
    };
    /** Static PhysX actors keep their old pose when a parent moves, so recreate them. */
    refreshStaticColliders(object) {
      for (const collider of object.getComponents(PhysXComponent)) {
        if (collider.static && collider.active) {
          collider.active = false;
          collider.active = true;
        }
      }
      for (const child of object.children) {
        this.refreshStaticColliders(child);
      }
    }
  };
  __publicField(TableHeight, "TypeName", "table-height");
  __decorateClass([
    property.float(0.3)
  ], TableHeight.prototype, "standingOffset", 2);

  // js/components/tile-interaction.ts
  var tile_interaction_exports = {};
  __export(tile_interaction_exports, {
    TileInteraction: () => TileInteraction
  });
  var TileInteraction = class extends Component3 {
    cursorTarget;
    get tileInteractionService() {
      return serviceLocator.get(TileInteractionService);
    }
    start() {
      this.cursorTarget = this.object.getComponent(CursorTarget);
      if (!this.cursorTarget) {
        console.error("TileInteraction component requires a CursorTarget component on the same object.");
        return;
      }
    }
    onActivate() {
      if (!this.cursorTarget) {
        return;
      }
      this.cursorTarget.onHover.add(this.onHover);
      this.cursorTarget.onUnhover.add(this.onUnhover);
      this.cursorTarget.onClick.add(this.onClick);
    }
    onDeactivate() {
      if (!this.cursorTarget) {
        return;
      }
      this.cursorTarget.onHover.remove(this.onHover);
      this.cursorTarget.onUnhover.remove(this.onUnhover);
      this.cursorTarget.onClick.remove(this.onClick);
    }
    onHover = (target, cursor) => {
      const tileData = this.object.getComponent(TileData);
      if (!tileData) {
        console.error("TileInteraction component requires a TileData component on the same object.");
        return;
      }
      this.tileInteractionService.emitTileHover(tileData.cell, cursor);
    };
    onUnhover = (target, cursor) => {
      const tileData = this.object.getComponent(TileData);
      if (!tileData) {
        console.error("TileInteraction component requires a TileData component on the same object.");
        return;
      }
      this.tileInteractionService.emitTileUnhover(tileData.cell, cursor);
    };
    onClick = (target, cursor) => {
      const tileData = this.object.getComponent(TileData);
      if (!tileData) {
        console.error("TileInteraction component requires a TileData component on the same object.");
        return;
      }
      this.tileInteractionService.emitTileClick(tileData.cell, cursor);
    };
  };
  __publicField(TileInteraction, "TypeName", "tile-interaction");

  // js/components/tile-preview-next.ts
  var tile_preview_next_exports = {};
  __export(tile_preview_next_exports, {
    TilePreviewNext: () => TilePreviewNext
  });
  var TRAY_EXTENTS = [2.27, 0.4, 2.27];
  var TilePreviewNext = class extends Component3 {
    tiles = [];
    trayTarget;
    trayCollider;
    get gameplay() {
      return serviceLocator.get(GamePlayService);
    }
    start() {
      const prefabs = this.tilePrefabsObject?.getComponent(TilePrefabs);
      if (!prefabs) {
        throw new Error("tile-preview-next: missing TilePrefabs component");
      }
      this.tilePrefabs = prefabs;
      this.trayTarget = this.object.addComponent(CursorTarget);
      const scaling = this.object.getScalingWorld();
      this.trayCollider = this.object.addComponent(PhysXComponent, {
        shape: Shape.Box,
        extents: TRAY_EXTENTS.map((extent, axis) => extent * scaling[axis]),
        static: true,
        active: false
      });
    }
    static onRegister(engine) {
      engine.registerComponent(CursorTarget);
    }
    onActivate() {
      this.trayTarget?.onClick.add(this.rotate);
      this.gameplay.onQueueChanged.add(this.showQueue);
      this.showQueue(this.gameplay.queue);
    }
    onDeactivate() {
      this.trayTarget?.onClick.remove(this.rotate);
      this.gameplay.onQueueChanged.remove(this.showQueue);
      this.clear();
    }
    rotate = () => {
      serviceLocator.get(TilePlayService).rotate(true);
    };
    clear = () => {
      for (const tile of this.tiles) {
        if (!tile.isDestroyed) {
          tile.destroy();
        }
      }
      this.tiles = [];
    };
    showQueue = (queue) => {
      this.clear();
      if (this.trayCollider) {
        this.trayCollider.active = !!queue;
      }
      if (!queue) {
        return;
      }
      const { next } = queue;
      const { x: x2, y: y2, z } = new HexagonTile(0, 0, 0).neighbors()[next.direction];
      const offset2 = new HexagonTile(x2, y2, z).to2D();
      this.tiles = [next.first, next.second].map((kind, index) => {
        const tile = this.tilePrefabs.spawnTile(kind, this.object, next.direction);
        const factor = index - 0.5;
        tile.setPositionLocal([offset2.x * factor, 0, offset2.y * factor]);
        return tile;
      });
    };
  };
  __publicField(TilePreviewNext, "TypeName", "tile-preview-next");
  __decorateClass([
    property.object({ required: true })
  ], TilePreviewNext.prototype, "tilePrefabsObject", 2);

  // js/components/tile-preview.ts
  var tile_preview_exports = {};
  __export(tile_preview_exports, {
    TilePreview: () => TilePreview
  });
  var TilePreview = class extends Component3 {
    tiles = [];
    /** Stay on the felt while the tiles hover, so the landing cells stay clear. */
    shadows = [];
    positions = [vec3_exports.create(), vec3_exports.create()];
    visible = false;
    elapsed = 0;
    unsubscribeHover;
    get gameplay() {
      return serviceLocator.get(GamePlayService);
    }
    start() {
      const prefabs = this.tilePrefabsObject?.getComponent(TilePrefabs);
      if (!prefabs) {
        throw new Error("tile-preview: missing TilePrefabs component");
      }
      this.tilePrefabs = prefabs;
    }
    onActivate() {
      this.gameplay.onQueueChanged.add(this.showQueue);
      this.gameplay.onPieceRotated.add(this.onRotated);
      this.showQueue(this.gameplay.queue);
      this.unsubscribeHover = serviceLocator.get(TileInteractionService).currentHoveredTile.subscribe(this.refresh);
    }
    onDeactivate() {
      this.gameplay.onQueueChanged.remove(this.showQueue);
      this.gameplay.onPieceRotated.remove(this.onRotated);
      this.unsubscribeHover?.();
      this.clear();
    }
    update(dt) {
      if (!this.visible) {
        return;
      }
      this.elapsed += dt;
      const steady = serviceLocator.get(SettingsService).settings.value.reducedMotion;
      const height = steady ? 0.25 : Math.sin(this.elapsed * 5) * 0.2 + 0.25;
      for (let i2 = 0; i2 < this.tiles.length; i2++) {
        this.positions[i2][1] = height;
        this.tiles[i2].setPositionLocal(this.positions[i2]);
      }
    }
    clear = () => {
      for (const object of [...this.tiles, ...this.shadows]) {
        if (!object.isDestroyed) {
          object.destroy();
        }
      }
      this.tiles = [];
      this.shadows = [];
      this.visible = false;
      this.engine.canvas.style.cursor = "default";
    };
    showQueue = (queue) => {
      this.clear();
      if (!queue) {
        return;
      }
      const piece = queue.current;
      this.tiles = [piece.first, piece.second].map(
        (kind) => this.tilePrefabs.spawnTile(kind, this.object, piece.direction, false)
      );
      this.shadows = this.tiles.map(() => this.tilePrefabs.spawnShadow(this.object));
      this.refresh();
    };
    onRotated = (piece) => {
      for (const tile of this.tiles) {
        this.tilePrefabs.rotateTile(tile, piece.direction);
      }
      this.refresh();
    };
    refresh = () => {
      const anchor = serviceLocator.get(TileInteractionService).currentHoveredTile.value;
      const pair = anchor && this.gameplay.getPlacement(anchor.id);
      this.visible = !!pair;
      this.engine.canvas.style.cursor = pair ? "none" : anchor ? "not-allowed" : "default";
      this.tiles.forEach((tile, index) => {
        const shadow = this.shadows[index];
        tile.setScalingLocal(pair ? [1, 1, 1] : [0, 0, 0]);
        shadow.setScalingLocal(pair ? [1, 1, 1] : [0, 0, 0]);
        if (pair) {
          const pos = pair[index].to2D();
          vec3_exports.set(this.positions[index], pos.x, 0.25, pos.y);
          tile.setPositionLocal(this.positions[index]);
          shadow.setPositionLocal([pos.x, shadow.getPositionLocal()[1], pos.y]);
        }
      });
    };
  };
  __publicField(TilePreview, "TypeName", "tile-preview");
  __decorateClass([
    property.object({ required: true })
  ], TilePreview.prototype, "tilePrefabsObject", 2);

  // cache/tiles/js/_editor_index.js
  _registerEditor(dist_exports);
  _registerEditor(dist_exports3);
  _registerEditor(dist_exports2);
  _registerEditor(guide_example_exports);
  _registerEditor(hex_grid_exports);
  _registerEditor(input_helper_exports);
  _registerEditor(move_feedback_exports);
  _registerEditor(pause_button_exports);
  _registerEditor(placement_cue_exports);
  _registerEditor(table_height_exports);
  _registerEditor(tile_data_exports);
  _registerEditor(tile_interaction_exports);
  _registerEditor(tile_prefabs_exports);
  _registerEditor(tile_preview_next_exports);
  _registerEditor(tile_preview_exports);
})();
