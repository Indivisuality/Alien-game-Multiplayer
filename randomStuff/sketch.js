// //Find the Maximum Number in an Array
// var numbers = [5, 12, 9, 21, 30, 18];
// var biggestnum = 0
// for (a=0 ; a<numbers.length ; a++)
// {
//   if(numbers[a]>biggestnum)
//   {
//     biggestnum=numbers[a]
//   }
// }

// //console.log (biggestnum)

// //Find Words Starting with a Specific Letter
// var fruits = ["apple", "banana", "apricot", "grape", "avocado"];
// var fruitswitha="a"
// var fruitswitha1=[]
// for (i=0 ; i<fruits.length ; i++)
// {
//   if (fruits[i].startsWith(fruitswitha))
//   {
//     fruitswitha1.push (fruits[i])
//   }
// }
// //console.log (fruitswitha1)


// ///Remove Falsy Values from an Array
// var arr = [0, 1, false, 2, "", 3, null, undefined, NaN, 4];
// var arr2=[]
// for (a=0 ; a<arr.length ; a++)
// { 
//   if (arr[a])
//   {
//     arr2.push (arr[a])
//   }
// }
// //console.log(arr2)














// ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// //Find words that end with a specific letter
//  let words1 = ["apple", "banana", "cherry", "grape", "kiwi", "mango"];
//  let words11=[]
//  let words111=a
//  for (q=0 ; q<words1.length ; q++)
//    {
//      if (words1[q].endsWith("a"))
//      {
//        words11.push(words1[q])
//      }
//    }
//   console.log (words11)
// //////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// // Find words with a specific length
// let words2 = ["apple", "banana", "cherry", "grape", "kiwi", "mango"];
// let lengthToFind = 5; // Words with exactly 5 letters
// let placeholder=[]
// for (c=0 ; c<words2.length ; c++)
// {
//   if(words2[c].length==lengthToFind)
//   {
//     placeholder.push (words2[c])
//   }
// }
// console.log (placeholder)
// /////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////


// // Count words that contain a specific letter

// let words124 = ["apple", "banana", "cherry", "grape", "kiwi", "mango"];
// let letter = "a";  
// let placeholder1= []
// for (r=0 ; r<words124.length ; r++)
// {
//     if (words124[r].includes("a"))
//     {
//       placeholder1.push(words124[r])
//     }  
// }
// console.log (placeholder1)
// console.log (placeholder1.length)

//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// let num = [3, 4, 5, 7, 15, 80, 45, 23, 50, 90];
// let num2 = [];

// for (let a = 0; a < num.length; a++) {
//   if (num[a] % 3 !== 0 && num[a] % 5 !== 0) {  
//     num2.push(num[a]);
//   }
// }

// console.log(num2);
// //Logical operators
// //&& - AND operator
// //||- OR operator
// // !- not operator


//not operator 
// var a=false
// let c=true
// var b=!a&&!c
// //     true && false
// console.log(b)

//prime numbers



// let num = [3, 4, 5, 7, 2,15, 1,80, 45, 23, 50, 90];
// let prime=[]

//customized
function isPrime(n)//n=parameter
{
  //n=4 
  if(n<2){
    //4<2
    return false
  }
  //not satisfied
  for (let a = 2; a <=Math.sqrt(n); a++)
    //2 = started from 2 only ----1, 0 is not prime; 2<



  {
    if(n%a==0){
      return false
    }//not satisfied
  }
  return true
}



// for (let a = 0; a < num.length; a++)// you are fetching each and every from an array
// {
//   if (isPrime(num[a]))//false
//     //isPrime(num[1])
//     //ispRime(4)
//   {
//     prime.push(num[a])
//   }
//   else{
//     console.log("not a prime number")
//   }
// }
// console.log(prime)



//Task 1:-Find the Largest Number in an Array using customized function
let biggestnum = 0;

function largestFinder(arr) {
  for (let z = 0; z < arr.length; z++) {
    if (arr[z] > biggestnum) {
      biggestnum = arr[z];
    }
  }
}

// Call the function with the entire array
let numbers = [10, 25, 65, 2, 90, 45];

largestFinder(numbers);                                                                                                                                                                       

console.log(biggestnum);











//Task 2:-Reverse a String using customized function
var name = "Charlie";
let reversed = [];

function reverseString(q) {
  let reversedStr = q.split('').reverse().join()
  reversed.push(reversedStr); 
}

reverseString(name);
console.log(reversed[0]);



/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

//addition of 2 numbers via cust
let num=[2,121121,31,312,3]
let ans=[]
let a=0

function addition(x)
{
  for ( let t = 0; t <x.length; t++)
  {
    a+=x[t]
    ans.push(a)

  }
  return ans
}
// 2, 14
// instead of 14
console.log (addition(num))


//
function add(x,y){
  console.log( x+y)
}

add(3,4)
//removing duplicates from an array


let dupe=[37,37,37,37,37,37,37]

function dupeRemover(a)
{
  return[...new Set(a)]


}
console.log (dupeRemover(dupe))


//spread example with arrays

let arr1 = [1, 2231113212132231, 3];
let arr2 = [4, 5, 613221321123321];

let merge =[...arr1,...arr2]

console.log (merge)
//objects
let obj={name:"info" ,Age: "14 years, 3 months, 4 day, 20 hours, 33 minutes, 29 seconds"}
let weeaa={...obj,age:15}
console.log (weeaa)

var fruits = ["banana", "apple", "mango", "grape", "avocado"]
var aa=0
for (a=0 ; a<fruits.length ; a++)
{
  if (fruits[a].includes("a"))
  {
    aa=aa+1
  }
}
console.log (aa)



















































































































































































































































































































































































































































































































































































































































































































































