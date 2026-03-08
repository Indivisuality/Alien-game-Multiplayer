function setup() {
  // let answer = 0;
  // let operation = prompt("Addition, Subtraction, Multiplication, or Division?");

  // // Get numbers only once
  // let num1 = parseFloat(prompt("Enter the first number"));
  // let num2 = parseFloat(prompt("Enter the second number"));

  // switch (operation) {
  //   case "Addition":
  //     answer = num1 + num2;
  //     console.log("Answer:", answer);
  //     break;

  //   case "Subtraction":
  //     answer = num1 - num2;
  //     console.log("Answer:", answer);
  //     break;

  //   case "Multiplication":
  //     answer = num1 * num2;
  //     console.log("Answer:", answer);
  //     break;

  //   case "Division":
  //     if (num2 !== 0) {
  //       answer = num1 / num2;
  //       console.log("Answer:", answer);
  //     } else {
  //       console.log("Error: Cannot divide by zero.");
  //     }
  //     break;

  //   default:
  //     console.log("Invalid operation. Please choose Addition, Subtraction, Multiplication, or Division.");
  // }

  // let correctNumber = 24; 
  // let chance=5;
  // for (let i = 1; i <= chance; i++) {
  //   let guess = parseInt(prompt(`Attempt ${i}: Guess a number between 1 and 100(WHOLE NUMBER PLEASE)`));

  //   if (guess === correctNumber) {
  //     let guess3 = parseInt(prompt("CORRECT"));
  //     break;
  //   } else if (guess < correctNumber) {
  //     let guess1 = parseInt(prompt("HIGHER"));
  //   } else if (guess > correctNumber) {
  //    let guess2 = parseInt(prompt("LOWER"));

  //   }

  //   if (i === chance) {
  //     let guess4 = parseInt(prompt(`Out of chances! The correct number was ${correctNumber}.`));
  //   }
  // }

  //Out of chances! The correct number was ${correctNumber}.`

  //Multiplication Table
  // let question=prompt("Enter A Number You Want A Multiplication Table For")
  // let multiplicationtable=0
  // for(let i=1;i<=20;i+=1)
  // {
  // multiplicationtable=question*i
  // console.log(question+"X"+i+"="+multiplicationtable)
  // }


  // // Base^exponent
  // let question2=int(prompt("Enter The Base For The An Exponent"))
  // let question3=int(prompt("Enter The Exponent For The An Exponent"))
  // let extra=1
  // for(let i=0;i<question3;i+=1)
  // {
  // if (i!=question3)
  // {
  // extra=extra*question2
  // }
  // }
  // console.log(extra)


  //reverse the strin
  // var name = "Charlie";
  // var reversed = [];

  // function reverseString(q) {
  //   var reversedStr = q.split('').reverse().join(''); 
  // }
  // reverseString(name);
  // console.log(reversed[0]); 



  //Problem: Calculate the sum of the digits of a number (e.g., 123 → 1 + 2 + 3 = 6).
  // let numbers = 1234567891011

  // let digitAdder = String(numbers).split('').map(Number);//correct 
  //  let sum=0
  //   for (let q = 0; q < digitAdder.length; q++) {
  //   sum+=digitAdder[q]
  //   }
  //   console.log(sum)
  // let qwe= 11
  // for (let i=1;i<qwe;i++)
  // {
  // let rows=""
  // for(let j=1;j<=i;j++)
  // {
  // rows+=j+" "
  // }
  // console.log(rows)
  // }



  // let qwe= 49
  // for (let i=qwe;i>=1;i--)
  // {
  // let rows=""
  // for(let j=1;j<=i;j++)
  // {
  // rows+=j+"  "
  // }
  // console.log(rows)
  // }



  //   let qwe = 5
  //   for (let a = qwe - qwe + 1; a <= qwe; a++) {
  //     let space = ""
  //     console.log(a)
  //     for (let b = qwe - a / 2; b >= 0; b--)
  //     {
  //     space+=" "
  //     }
  //     for(let c=a;c<=qwe;c++)
  //     {
  //     console.log(c)
  //     }
  // }



  //    //REGULAR PYRAMID
  //   let rows = 10
  //   let space = ""
  //   for (i = 1; i <= rows; i++)//for rows
  //   {

  //     //i=1
  //     //console.log(i)
  //     for (let a = 1; a <= rows - i; a++)//for spaces
  //     {
  //       //space will be printed from 1 to 9
  //       //space will be printed until 8
  //       space += " "
  //     }

  //     for (b=1;b<=2*i-1;b++)//for stars according to rows
  //     {
  //     space+="*"
  //     }
  //     space+="\n"// going to next row
  // }
  // console.log(space)



  // //UPSIDE DOWN PYRANMID
  //   let rows2 = 10
  //   let space2 = ""
  //   for (i = rows2; i >= 0; i--)//for rows
  //   {

  //     //i=1
  //     //console.log(i)
  //     for (let a = rows2; a >= 0 + i; a--)//for spaces
  //     {
  //       //space will be printed from 1 to 9
  //       //space will be printed until 8
  //       space2 += " "
  //     }

  //     for (b=1;b<=2*i-1;b++)//for stars according to rows
  //     {
  //     space2+="*"
  //     }
  //     space2+="\n"// going to next row
  // }
  // console.log(space2)



  //Diagonal pattern for name
  //   let name = "Charlie"
  //   let namelength = name.length
  //   let spaces3 = ""
  //   console.log(namelength)
  //   for (let a = 0; a < namelength; a++)//rows
  //   {
  //     for (let b = 0; b < namelength; b++)//columns
  //     {
  //       if (a == b|| a+b===namelength-1) {
  //         spaces3 += name[a] + " "
  //       }
  //       else {
  //         spaces3 += "* "
  //       }
  //       //  space3+= (a=== b) ? name[a] + ' ' : '* '; //ternary operator
  //     }

  //     spaces3 += "\n"
  //   }
  //   console.log(spaces3)
  // }

  //hint :-your a or b should be equals to 1 or a or b should be equals to total count  let name = "Charlie"
  // let n = 100;
  // let pattern = '';

  // for (let i = 1; i <= n; i++) {
  //   for (let j = 1; j <= n; j++) {
  //     if (i === 1 || i === n || j === 1 || j === n) {
  //       pattern += '* ';
  //     } else {
  //       pattern += '  ';
  //     }
  //   }
  //   pattern += '\n';
  // }

  // console.log(pattern);

  // let n = "Charlie"
  // let namelength = n.length
  // let stars = "*"
  // for (let a = 0; a < namelength; a++) {
  //   for (let b = 0; b < namelength; b++) {
  //     if ()
  //     stars += " *"

  //   }
  //   stars += '\n'
  // }
  // console.log (stars)




  //hint :-your a or b should be equals to 1 or a or b should be equals to total count  let name = "Charlie"
  // let n = "charlie";
  // let namelength=n.length
  // let pattern = '';

  // for (let i = 1; i <= namelength; i++) {
  //   for (let j = 1; j <= namelength; j++) {
  //     if (i === 1 || i === namelength || j === 1 || j === namelength) {
  //     let position=(i+j-2)%namelength
  //       pattern += n[position] + ' ';
  //     } else {
  //       pattern += '  ';
  //     }
  //   }
  //   pattern += '\n';
  // }

  // console.log(pattern);



  //Diamond 
  // let rows = 405;
  // let diamond = "";

  // // Top half
  // for (let i = 1; i <= rows; i++) {
  //   // Spaces
  //   for (let a = 1; a <= rows - i; a++) {
  //     diamond += " ";
  //   }
  //   // Stars
  //   for (let b = 1; b <= 2*i - 1; b++) {
  //     diamond += "*";
  //   }
  //   diamond += "\n";
  // }

  // // Bottom half (inverted pyramid)
  // for (let i = rows - 1; i >= 1; i--) {  // Note: starts from rows-1 to avoid duplicate middle line
  //   // Spaces
  //   for (let a = 1; a <= rows - i; a++) {
  //     diamond += " ";
  //   }
  //   // Stars
  //   for (let b = 1; b <= 2*i - 1; b++) {
  //     diamond += "*";
  //   }
  //   diamond += "\n";
  // }

  // console.log(diamond);

  // let time=prompt("Enter Time In Second")
  // let h=Math.floor(time/3600)
  // let m=Math.floor((time%3600)/60)
  // let s =time%60
  // console.log (h+":"+m+":"+s)




}