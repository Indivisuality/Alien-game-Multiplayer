let array1=[[1,2,3,4,5,7],[1,2,3,4,5],[1,2,3,4,5]]
let array2=[[1,2,3,4,5],[1,2,3,4,5],[1,2,3,4,5]]
let array3=[[],[],[]]



for(i=0;i<array1.length&&array2.length;i++) 
{
    for(j=0;j<array1[i].length&&array2[i].length;j++)
    {
        if(array1[i][j]==null)
            {
            array1[i][j]=0
            }
        if(array2[i][j]==null)
            {
            array2[i][j]=0
            }
        array3[i][j]=array1[i][j]+array2[i][j]
    }
}


console.log(array3)
























