// 偏光板１枚を透過したときの色の計算
function beforeColorCalculate() {

    // XYZ刺激値への変換（等色関数×スペクトル）
    for (let i = 380; i <= 750; i++) {
        xArrBefore[i - 380] = R_all[i-380]*osArrOrigin[i - 380] * xLambda[i - 380]
        yArrBefore[i - 380] = R_all[i-380]*osArrOrigin[i - 380] * yLambda[i - 380]
        zArrBefore[i - 380] = R_all[i-380]*osArrOrigin[i - 380] * zLambda[i - 380]
        R_os[i-380] = R_all[i-380]*osArrOrigin[i - 380]
    }
    Intensity_all_now = math.sum(R_os)
    for (let i = 380; i <= 750; i++) {
        speyBox[i-380]= osArrOrigin[i - 380] * yLambda[i - 380]*R_all[i-380]
    }
    spey = math.sum(speyBox)
    K = 1.00/spey //0.5
    // RGBへの変換
    xSumBefore = math.sum(xArrBefore)*K
    ySumBefore = math.sum(yArrBefore)*K
    zSumBefore = math.sum(zArrBefore)*K
    tosRGB = [
        [3.2406, -1.5372, -0.4986],
        [-0.9689, 1.8758, 0.0415],
        [0.0557, -0.2040, 1.0570]
    ]
    rgbBefore = math.multiply(tosRGB, [xSumBefore, ySumBefore, zSumBefore])
    rBefore = toRGB(rgbBefore[0])
    gBefore = toRGB(rgbBefore[1])
    bBefore = toRGB(rgbBefore[2])
    // 要素へのRGBの反映
    let beforeColor = select("#beforeColor")
    beforeColor.style("background-color:rgb(" + str(rBefore) + "," + str(gBefore) + "," + str(bBefore) + ")")
    return rBefore, gBefore, bBefore

}

// セロハン及び二枚目の偏光板を透過した時の処理
function afterColorCalculate() {

    // セロハンの組数が１枚以上ある場合
    if (colabNum >= 1) {
        let ls_xArrAfter =[]
        let ls_yArrAfter=[]
        let ls_zArrAfter =[]

        // 計算には１組目のセロハンを基準とした相対角度を使う
        let referenceAngle = select("#rotateInput-1")
        let a = radians(-referenceAngle.value()) // 一組目のセロハンに対する偏光板一枚目の相対的な回転角
        let firstCellophaneNum = select("#numInput-1") // セロハン１組目の枚数
        let firstopdInput = select("#opdInput-1")// セロハン1組目の光路差
        E_1 = [[-sin(a)], [cos(a)]]

        // それぞれの波長毎に計算
        for (let i = 380; i <= 750; i++) {

            let l = i
            let delta = dArr[i - 380]*firstCellophaneNum.value() * 2 * firstopdInput.value() * PI / l/100
            let cello = [[1, 0], [0, math.exp(math.complex(0, -delta))]]
            E_2 = math.multiply(cello, E_1)

            // セロハンの組数が2組以上の場合、それぞれのセロハンに関する計算を再帰的に行う
            if (colabNum >= 2) {
                for (let n = 2; n <= colabNum; n++) {
                    let otherCellophaneNum = select("#numInput-" + n)
                    let otheropdInput = select("#opdInput-" + n)
                    let delta = dArr[i - 380]*otherCellophaneNum.value() * 2 * otheropdInput.value() * PI / l/100
                    let cello = [[1, 0], [0, math.exp(math.complex(0, -delta))]]
                    let targetAngle = select("#rotateInput-" + n)
                    let b = radians(targetAngle.value() - referenceAngle.value())
                    E_2 = math.multiply(r_theta(b), math.multiply(cello, math.multiply(mai_r_theta(b), E_2)))
                }
            }


            let c
            if (polarizerSelect.value() == "平行ニコル配置") {
                c = radians(-referenceAngle.value())
            } else if (polarizerSelect.value() == "直交ニコル配置") {
                c = radians(-referenceAngle.value()) - radians(90)
            }

            E_3 = math.multiply(jhons(c), E_2)
            let relativeStrength = math.abs(math.abs(math.multiply(E_3[0], E_3[0])) + math.abs(math.multiply(E_3[1], E_3[1])))
            osArr[i - 380] = (relativeStrength * osArrOrigin[i - 380]*R_all[i-380])
            xArrAfter[i - 380] = osArr[i - 380] * xLambda[i - 380]
            yArrAfter[i - 380] = osArr[i - 380] * yLambda[i - 380]
            zArrAfter[i - 380] = osArr[i - 380] * zLambda[i - 380]
            // 明度の表現の為の, 光源スペクトル成分*等色関数*補正関数
            ls_xArrAfter[i-380] = osArrOrigin[i - 380]*R_all[i-380]*xLambda[i - 380]
            ls_yArrAfter[i-380] = osArrOrigin[i - 380]*R_all[i-380]*yLambda[i - 380]
            ls_zArrAfter[i-380] = osArrOrigin[i - 380]*R_all[i-380]*zLambda[i - 380]
        }
        Intensity_all_now = math.sum(osArr)
        for (let i = 380; i <= 750; i++) {
        speyBox[i-380]= osArrOrigin[i - 380] * yLambda[i - 380]*R_all[i-380]
        }
        spey = math.sum(speyBox)
        K = 1.00/spey
        xSumAfter = math.sum(xArrAfter)*K
        ySumAfter = math.sum(yArrAfter)*K
        zSumAfter = math.sum(zArrAfter)*K
        tosRGB = [
            [3.2406, -1.5372, -0.4986],
            [-0.9689, 1.8758, 0.0415],
            [0.0557, -0.2040, 1.0570]
        ]
        sRGB = math.multiply(tosRGB, [xSumAfter, ySumAfter, zSumAfter])
        rAfter = toRGB(sRGB[0])
        gAfter = toRGB(sRGB[1])
        bAfter = toRGB(sRGB[2])

    }
    // セロハンの組が0組の場合
    else {
        if (polarizerSelect.value() == "平行ニコル配置") {
            rAfter = rBefore
            gAfter = gBefore
            bAfter = bBefore
        } else if (polarizerSelect.value() == "直交ニコル配置") {
            rAfter = 0
            gAfter = 0
            bAfter = 0
            for (let i = 380; i <= 750; i++) {
                osArr[i - 380] = 0

            }
        }
    }

    // 色を要素に反映
    let afterColor = select("#afterColor")
    afterColor.style("background-color:rgb(" + str(rAfter) + "," + str(gAfter) + "," + str(bAfter) + ")")
    return rAfter, gAfter, bAfter

}

// セロハン及び二枚目の偏光板を透過した時の処理(セロハン1枚のみ)
function afterColorCalculate1() {

    // セロハンの組数が１枚以上ある場合
    if (colabNum >= 1) {
        // 計算には１組目のセロハンを基準とした相対角度を使う
        let referenceAngle = select("#rotateInput-1")
        let a = radians(-referenceAngle.value()) // 一組目のセロハンに対する偏光板一枚目の相対的な回転角
        let firstCellophaneNum = select("#numInput-1") // セロハン１組目の枚数
        let firstopdInput = select("#opdInput-1")// セロハン1組目の光路差
        E_1 = [[-sin(a)], [cos(a)]]

        // それぞれの波長毎に計算
        for (let i = 380; i <= 750; i++) {

            let l = i
            let delta = dArr[i - 380]*firstCellophaneNum.value() * 2 * firstopdInput.value() * PI / l/100
            let cello = [[1, 0], [0, math.exp(math.complex(0, -delta))]]
            E_2 = math.multiply(cello, E_1)
            if (polarizerSelect.value() == "平行ニコル配置") {
                c = radians(-referenceAngle.value())
            } else if (polarizerSelect.value() == "直交ニコル配置") {
                c = radians(-referenceAngle.value()) - radians(90)
            }

            E_3 = math.multiply(jhons(c), E_2)
            let relativeStrength = math.abs(math.abs(math.multiply(E_3[0], E_3[0])) + math.abs(math.multiply(E_3[1], E_3[1])))
            osArr[i - 380] = (relativeStrength * osArrOrigin[i - 380]*R_all[i-380])
            xArrAfter[i - 380] = osArr[i - 380] * xLambda[i - 380]
            yArrAfter[i - 380] = osArr[i - 380] * yLambda[i - 380]
            zArrAfter[i - 380] = osArr[i - 380] * zLambda[i - 380]
        }
        for (let i = 380; i <= 750; i++) {
        speyBox[i-380]= osArrOrigin[i - 380] * yLambda[i - 380]*R_all[i-380]
        }
        spey = math.sum(speyBox)
        K = 1.00/spey
        xSumAfter = math.sum(xArrAfter)*K
        ySumAfter = math.sum(yArrAfter)*K
        zSumAfter = math.sum(zArrAfter)*K
        tosRGB = [
            [3.2406, -1.5372, -0.4986],
            [-0.9689, 1.8758, 0.0415],
            [0.0557, -0.2040, 1.0570]
        ]
        sRGB = math.multiply(tosRGB, [xSumAfter, ySumAfter, zSumAfter])
        rAfter1 = toRGB(sRGB[0])
        gAfter1 = toRGB(sRGB[1])
        bAfter1 = toRGB(sRGB[2])
    }

    // セロハンの組が0組の場合
    else {
        if (polarizerSelect.value() == "平行ニコル配置") {
            rAfter1 = rBefore
            gAfter1 = gBefore
            bAfter1 = bBefore
        } else if (polarizerSelect.value() == "直交ニコル配置") {
            rAfter1 = 0
            gAfter1 = 0
            bAfter1 = 0
            for (let i = 380; i <= 750; i++) {
                osArr[i - 380] = 0

            }
        }
    }

    //色を要素に反映
    return rAfter1, gAfter1, bAfter1

}

// セロハン及び二枚目の偏光板を透過した時の処理
function afterColorCalculates(binaryString) {
    let bi =0;
    let tape_sum=0;
    let numStart=0;
    let firstCellophaneNum
    let referenceAngle
    let a
    let bit = new Array(binaryString.length).fill(0);//配列の宣言-バイナリの要素を指定する配列
    for (let j = 0; j < binaryString.length; j++) {
    bit[j] = parseInt(binaryString[j], 10);
    if(bit[j]==0){tape_sum+=1;}
    }
    
    if (bit[0] == 0) {//colabNum2: 00,01
        // 計算には１組目のセロハンを基準とした相対角度を使う
        referenceAngle = select("#rotateInput-1")
        a = radians(-referenceAngle.value()) // 一組目のセロハンに対する偏光板一枚目の相対的な回転角
        firstCellophaneNum = select("#numInput-1") // セロハン１組目の枚数
        E_1 = [[-sin(a)], [cos(a)]]
        numStart=1;
    } 
    else{//colabNum:10,11
        for (let j = 0; j < binaryString.length-1; j++) { //10等の小さい数でも探索できるように，0から探索開始 2024.6.21
            if (bit[j] == 0) {
                numStart = j; //10について, 1
                bi=1;
                break
            }
        } 
        if(bi==0){ //全て1であった場合
            if(bit[binaryString.length-1]==0){
                numStart=binaryString.length-1
            }else{numStart=0}
        }
        if(numStart!=0){
        let numS = numStart + 1;
        referenceAngle = select("#rotateInput-" + numS)
        a = radians(-referenceAngle.value()) // 一組目のセロハンに対する偏光板一枚目の相対的な回転角
        firstCellophaneNum = select("#numInput-" + numS) // セロハン１組目の枚数
        E_1 = [[-sin(a)], [cos(a)]]
    }
    }
    
    if(numStart!==0){
    // それぞれの波長毎に計算
    for (let i = 380; i <= 750; i++) {
        let l = i
        let firstopdInput = select("#opdInput-1")// セロハン1組目の光路差
        let delta = dArr[i - 380]*firstCellophaneNum.value()* 2 * firstopdInput.value()* PI / l /100//2024.6.22 firstCellophaneの値をvalueで数値化しないとだめだった!
        let cello = [[1, 0], [0, math.exp(math.complex(0, -delta))]]
        E_2 = math.multiply(cello, E_1)
    
        if (bit[0] == 0) {
            for (let j = 1; j <colabNum; j++) {//2角組目以降..
                let n = j + 1;
                let otherCellophaneNum = select("#numInput-" + n)
                let otheropdInput = select("#opdInput-" + n)
                let delta = dArr[i - 380]*otherCellophaneNum.value() * 2 * otheropdInput.value() * PI / l/100
                let cello = [[1, 0], [0, math.exp(math.complex(0, -delta))]]
                let targetAngle = select("#rotateInput-" + n)
                let b = radians(targetAngle.value() - referenceAngle.value())
                if (bit[j] == 0) {
                    E_2 = math.multiply(r_theta(b), math.multiply(cello, math.multiply(mai_r_theta(b), E_2)))
                }
                else { E_2 = E_2; }
            }
        }
        else if(tape_sum>1){
            for (let k = numStart+1; k < binaryString.length; k++) { //2024.6.19 n=numStartから+1?
                let num = k + 1;
                let otherCellophaneNum = select("#numInput-" + num)
                let otheropdInput = select("#opdInput-" + num)
                let delta = dArr[i - 380]*otherCellophaneNum.value() * 2 * otheropdInput.value() * PI / l/100
                let cello = [[1, 0], [0, math.exp(math.complex(0, -delta))]]
                let targetAngle = select("#rotateInput-" + num)
                let b = radians(targetAngle.value() - referenceAngle.value()) //2024.6.21 いや,こっちでダメ?!
                if (bit[k] == 0) {
                    E_2 = math.multiply(r_theta(b), math.multiply(cello, math.multiply(mai_r_theta(b), E_2))) //2024.6.21 ここでバグが生じる
                }
                else { E_2 = E_2; }
            }
        }
    
    
        let c
        if (polarizerSelect.value() == "平行ニコル配置") {
            c = radians(-referenceAngle.value())
        } else if (polarizerSelect.value() == "直交ニコル配置") {
            c = radians(-referenceAngle.value()) - radians(90)
        }
        
        E_3 = math.multiply(jhons(c), E_2)
        let relativeStrength = math.abs(math.abs(math.multiply(E_3[0], E_3[0])) + math.abs(math.multiply(E_3[1], E_3[1])))
        osArr[i - 380] = (relativeStrength * osArrOrigin[i - 380]*R_all[i-380])
        xArrAfter[i - 380] = osArr[i - 380] * xLambda[i - 380]
        yArrAfter[i - 380] = osArr[i - 380] * yLambda[i - 380]
        zArrAfter[i - 380] = osArr[i - 380] * zLambda[i - 380]
    
    }

    for (let i = 380; i <= 750; i++) {
        speyBox[i-380]= osArrOrigin[i - 380] * yLambda[i - 380]*R_all[i-380]
        }
    spey = math.sum(speyBox)
    K = 1.00/spey
    xSumAfter = math.sum(xArrAfter)*K
    ySumAfter = math.sum(yArrAfter)*K
    zSumAfter = math.sum(zArrAfter)*K
    tosRGB = [    [3.2406, -1.5372, -0.4986],
        [-0.9689, 1.8758, 0.0415],
        [0.0557, -0.2040, 1.0570]
    ]
    sRGB = math.multiply(tosRGB, [xSumAfter, ySumAfter, zSumAfter])
    rAfter2 = toRGB(sRGB[0])
    gAfter2 = toRGB(sRGB[1])
    bAfter2 = toRGB(sRGB[2])
    }
    else{ 
        if (polarizerSelect.value() == "平行ニコル配置") {
            rAfter2 = 200; gAfter2 = 200; bAfter2 = 200;
        } else if (polarizerSelect.value() == "直交ニコル配置") {
            rAfter2 = 0; gAfter2 = 0; bAfter2 = 0;
            }
    }
    
    // 色を要素に反映
    
    return rAfter2, gAfter2, bAfter2;
    
    }


    // 総レイヤー : セロハン及び二枚目の偏光板を透過した時の処理
function afterColorCalculate4(A,B,C) {
    let getgridColabNum = getgridColabNum1+getgridColabNum2+getgridColabNum3 
    // セロハンの組数が１枚以上ある場合
    if (getgridColabNum>= 1) {
        let referenceAngle;
        let firstCellophaneNum
        if(A>0){
        // 計算には１組目のセロハンを基準とした相対角度を使う
            referenceAngle = grid1[1][0] //レイヤー１ : 1組目-角度
            let a = radians(-referenceAngle.value()) // 一組目のセロハンに対する偏光板一枚目の相対的な回転角
            firstCellophaneNum = grid1[0][0] //レイヤー１ : 1組目-枚数
            E_1 = [[-sin(a)], [cos(a)]]
        }else if(A==0 && B>=1){
              // 計算には１組目のセロハンを基準とした相対角度を使う
            referenceAngle = grid2[1][0] //レイヤー１ : 1組目-角度
            let a = radians(-referenceAngle.value()) // 一組目のセロハンに対する偏光板一枚目の相対的な回転角
            firstCellophaneNum = grid2[0][0] //レイヤー１ : 1組目-枚数
            E_1 = [[-sin(a)], [cos(a)]]
        } else if(A==0 && B==0&& C>=1){
              // 計算には１組目のセロハンを基準とした相対角度を使う
            referenceAngle = grid3[1][0] //レイヤー１ : 1組目-角度
            let a = radians(-referenceAngle.value()) // 一組目のセロハンに対する偏光板一枚目の相対的な回転角
            firstCellophaneNum = grid3[0][0] //レイヤー１ : 1組目-枚数
            E_1 = [[-sin(a)], [cos(a)]]
        }
            // それぞれの波長毎に計算
                for (let i = 380; i <= 750; i++) {
                if(A>0){
                    let l = i //波長
                    let firstopdInput = grid1[2][0] //レイヤー１ : 1組目-光路差
                    let delta = dArr[i - 380]*firstCellophaneNum.value()* 2 * firstopdInput.value()* PI / l /100//2024.6.22 firstCellophaneの値をvalueで数値化しないとだめだった!
                    let cello = [[1, 0], [0, math.exp(math.complex(0, -delta))]]
                    E_2 = math.multiply(cello, E_1)
                if(A>=2){
                //第1レイヤー2組目以降
                for (let j = 2; j <= A; j++) {//2角組目以降..
                    let otherCellophaneNum = grid1[0][j-1] //レイヤー１ : 2組目以降-枚数
                    let otheropdInput =  grid1[2][j-1] //レイヤー１ : 2組目以降-光路差
                    let delta = dArr[i - 380]*otherCellophaneNum.value() * 2 * otheropdInput.value() * PI / l/100
                    let cello = [[1, 0], [0, math.exp(math.complex(0, -delta))]]
                    let targetAngle = grid1[1][j-1] //レイヤー１ : 2組目以降-角度
                    let b = radians(targetAngle.value() - referenceAngle.value())
                    E_2 = math.multiply(r_theta(b), math.multiply(cello, math.multiply(mai_r_theta(b), E_2)))
                }
                }
                //第2レイヤー-台紙
                    let otherCellophaneNum2 = 1
                    let otheropdInput2 =  grid2[2][0] //レイヤー2 : 1組目以降-光路差
                    let delta2 = dArr[i - 380]*otherCellophaneNum2 * 2 * otheropdInput2.value() * PI / l/100
                    let cello2 = [[1, 0], [0, math.exp(math.complex(0, -delta2))]]
                    let targetAngle2 = 90 //(2025.10.04 . 元々90)
                    let b2 = radians(targetAngle2 - referenceAngle.value())
                    E_2 = math.multiply(r_theta(b2), math.multiply(cello2, math.multiply(mai_r_theta(b2), E_2)))
                //第2レイヤー1組目以降
                if(B>=1){
                for (let j = 1; j <=B; j++) {//1角組目以降..
                    let otherCellophaneNum = grid2[0][j-1] //レイヤー2 : 1組目以降-枚数
                    let otheropdInput =  grid2[2][j-1] //レイヤー2 : 1組目以降-光路差
                    let delta = dArr[i - 380]*otherCellophaneNum.value() * 2 * otheropdInput.value() * PI / l/100
                    let cello = [[1, 0], [0, math.exp(math.complex(0, -delta))]]
                    let targetAngle = grid2[1][j-1] //レイヤー2 :1組目以降-角度
                    let b = radians(targetAngle.value() - referenceAngle.value())
                    E_2 = math.multiply(r_theta(b), math.multiply(cello, math.multiply(mai_r_theta(b), E_2)))
                    }
                }
                 //第3レイヤー-台紙
                    let otherCellophaneNum3 = 1
                    let otheropdInput3 =  grid3[2][0] //レイヤー2 : 1組目以降-光路差
                    let delta3 = dArr[i - 380]*otherCellophaneNum3 * 2 * otheropdInput3.value() * PI / l/100
                    let cello3 = [[1, 0], [0, math.exp(math.complex(0, -delta3))]]
                    let targetAngle3 = 90 //(2025.10.04 . 元々90)
                    let b3 = radians(targetAngle3 - referenceAngle.value())
                    E_2 = math.multiply(r_theta(b3), math.multiply(cello3, math.multiply(mai_r_theta(b3), E_2)))
                if(C>=1){
                  //第3レイヤー1組目以降
                for (let j = 1; j <=C; j++) {//1角組目以降..
                    let otherCellophaneNum = grid3[0][j-1] //レイヤー3 : 1組目以降-枚数
                    let otheropdInput =  grid3[2][j-1] //レイヤー3 : 1組目以降-光路差
                    let delta = dArr[i - 380]*otherCellophaneNum.value() * 2 * otheropdInput.value() * PI / l/100
                    let cello = [[1, 0], [0, math.exp(math.complex(0, -delta))]]
                    let targetAngle = grid3[1][j-1] //レイヤー3 : 1組目以降-角度
                    let b = radians(targetAngle.value() - referenceAngle.value())
                    E_2 = math.multiply(r_theta(b), math.multiply(cello, math.multiply(mai_r_theta(b), E_2)))
                    }
                }
                }
                else if(A==0 && B>=1){
                    let l = i //波長
                    let firstopdInput = grid2[2][0] //レイヤー１ : 1組目-光路差
                    let delta = dArr[i - 380]*firstCellophaneNum.value()* 2 * firstopdInput.value()* PI / l /100//2024.6.22 firstCellophaneの値をvalueで数値化しないとだめだった!
                    let cello = [[1, 0], [0, math.exp(math.complex(0, -delta))]]
                    E_2 = math.multiply(cello, E_1)
                //第2レイヤー2組目以降
                if(B>=2){
                for (let j = 2; j <=B; j++) {//1角組目以降..
                    let otherCellophaneNum = grid2[0][j-1] //レイヤー2 : 1組目以降-枚数
                    let otheropdInput =  grid2[2][j-1] //レイヤー2 : 1組目以降-光路差
                    let delta = dArr[i - 380]*otherCellophaneNum.value() * 2 * otheropdInput.value() * PI / l/100
                    let cello = [[1, 0], [0, math.exp(math.complex(0, -delta))]]
                    let targetAngle = grid2[1][j-1] //レイヤー2 :1組目以降-角度
                    let b = radians(targetAngle.value() - referenceAngle.value())
                    E_2 = math.multiply(r_theta(b), math.multiply(cello, math.multiply(mai_r_theta(b), E_2)))
                    }
                }
                if(C>=1){
                  //第3レイヤー1組目以降
                for (let j = 1; j <=C; j++) {//1角組目以降..
                    let otherCellophaneNum = grid3[0][j-1] //レイヤー3 : 1組目以降-枚数
                    let otheropdInput =  grid3[2][j-1] //レイヤー3 : 1組目以降-光路差
                    let delta = dArr[i - 380]*otherCellophaneNum.value() * 2 * otheropdInput.value() * PI / l/100
                    let cello = [[1, 0], [0, math.exp(math.complex(0, -delta))]]
                    let targetAngle = grid3[1][j-1] //レイヤー3 : 1組目以降-角度
                    let b = radians(targetAngle.value() - referenceAngle.value())
                    E_2 = math.multiply(r_theta(b), math.multiply(cello, math.multiply(mai_r_theta(b), E_2)))
                    }
                }
                }else if(A==0 && B==0&& C>=1){
                    let l = i //波長
                    let firstopdInput = grid3[2][0] //レイヤー１ : 1組目-光路差
                    let delta = dArr[i - 380]*firstCellophaneNum.value()* 2 * firstopdInput.value()* PI / l /100//2024.6.22 firstCellophaneの値をvalueで数値化しないとだめだった!
                    let cello = [[1, 0], [0, math.exp(math.complex(0, -delta))]]
                    E_2 = math.multiply(cello, E_1)
                if(C>=2){
                  //第3レイヤー1組目以降
                for (let j = 2; j <=C; j++) {//1角組目以降..
                    let otherCellophaneNum = grid3[0][j-1] //レイヤー3 : 1組目以降-枚数
                    let otheropdInput =  grid3[2][j-1] //レイヤー3 : 1組目以降-光路差
                    let delta = dArr[i - 380]*otherCellophaneNum.value() * 2 * otheropdInput.value() * PI / l/100
                    let cello = [[1, 0], [0, math.exp(math.complex(0, -delta))]]
                    let targetAngle = grid3[1][j-1] //レイヤー3 : 1組目以降-角度
                    let b = radians(targetAngle.value() - referenceAngle.value())
                    E_2 = math.multiply(r_theta(b), math.multiply(cello, math.multiply(mai_r_theta(b), E_2)))
                    }
                }
                }
                    let c
                    if (polarizerSelect.value() == "平行ニコル配置") {
                        c = radians(-referenceAngle.value())
                    } else if (polarizerSelect.value() == "直交ニコル配置") {
                        c = radians(-referenceAngle.value()) - radians(90)
                    }
                    E_3 = math.multiply(jhons(c), E_2)
                    let relativeStrength = math.abs(math.abs(math.multiply(E_3[0], E_3[0])) + math.abs(math.multiply(E_3[1], E_3[1])))
                    osArr[i - 380] = (relativeStrength * osArrOrigin[i - 380]*R_all[i-380])
                    xArrAfter[i - 380] = osArr[i - 380] * xLambda[i - 380]
                    yArrAfter[i - 380] = osArr[i - 380] * yLambda[i - 380]
                    zArrAfter[i - 380] = osArr[i - 380] * zLambda[i - 380]
                }
                for (let i = 380; i <= 750; i++) {
                    speyBox[i-380]= osArrOrigin[i - 380] * yLambda[i - 380]*R_all[i-380]
                    }
                spey = math.sum(speyBox)
                K = 1.00/spey
                xSumAfter = math.sum(xArrAfter)*K
                ySumAfter = math.sum(yArrAfter)*K
                zSumAfter = math.sum(zArrAfter)*K
                tosRGB = [    [3.2406, -1.5372, -0.4986],
                    [-0.9689, 1.8758, 0.0415],
                    [0.0557, -0.2040, 1.0570]
                ]
                sRGB = math.multiply(tosRGB, [xSumAfter, ySumAfter, zSumAfter])
                rAfter2 = toRGB(sRGB[0])
                gAfter2 = toRGB(sRGB[1])
                bAfter2 = toRGB(sRGB[2])
                }
                else{ 
                    if (polarizerSelect.value() == "平行ニコル配置") {
                        rAfter2 = 200; gAfter2 = 200; bAfter2 = 200;
                    } else if (polarizerSelect.value() == "直交ニコル配置") {
                        rAfter2 = 0; gAfter2 = 0; bAfter2 = 0;
                        }
                }
                
            
                return rAfter2, gAfter2, bAfter2;
    
    }