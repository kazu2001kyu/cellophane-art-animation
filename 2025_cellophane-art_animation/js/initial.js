// <変数の宣言>
    let cmfTable, osTable;
    let img; 
    let img2,img3,img4,img5;
    let polarizerSelect, // 偏光板の配置方法のselect要素
        opdInput, // 光路差のinput要素
        cellophaneAddButton, // セロハン追加のbutton要素
        cellophaneRemoveButton; // セロハン削除のbutton要素
    let cmfRowNum; // 等色関数のデータ行数
    let osRowNum; // 強度分布のデータ行数
    let dRowNum;//光路差のデータ行数
    let waveLengthArr; // 波長の配列
    let xLambda, yLambda, zLambda; // XYZ等色関数の配列
    let osArr, osArrOrigin; // 強度データの配列
    let dArr //光路差のデータの配列
    let xArrAfter = [], yArrAfter = [], zArrAfter = []; // 一枚目の偏光板を透過したときのxyz要素
    let xArrBefore = [], yArrBefore = [], zArrBefore = []; // 二枚目の偏光板を透過したときのxyz要素
    let ls_xArrAfter= [],ls_yArrAfter= [],ls_zArrAfter= []; //明るさ調節の為の光源の強さに相当
    let sum_ls_xArrAfter, sum_ls_yArrAfter,sum_ls_zArrAfter;
    let cellophaneNum; // セロハンの枚数
    let colabNum = 0;
    let cellophaneArr = []; // セロハンのデータ配列
    let rBefore = 0, gBefore = 0, bBefore = 0; // 一枚目の偏光板を透過したときのrgb要素
    let rAfter = 0, gAfter = 0, bAfter = 0; // 二枚目の偏光板を透過したときのrgb要素
    let rAfter1 = 0, gAfter1 = 0, bAfter1 = 0; // 二枚目の偏光板を透過したときのrgb要素(※ セロハン1枚のみ)
    let rAfter2=0, gAfter2=0, bAfter2 = 0; // 二枚目の偏光板を透過したときのrgb要素(※ セロハン2枚以上)
    let rAfter02, gAfter02,bAfter02; // クラスター分類で面積最大のエリア-枚数0枚分の色データ収納

    //分離軸判定で使用した変数の追加 2024.6.14
    let centerX, centerY; // 判定で用いる座標の中心点
    let x1, x2, x3, x4, y1, y2, y3, y4; //判定するテープの4隅の点座標
    let tape_angle_get;
    let radius; //セロハンのサイズ(高さ) 2024.3.17までは111
    let precolabNum;
    let rAftera;
    let gAftera;
    let bAftera;
    let slider;

    //分割描画で新たに必要となった変数
    let count2;
    let lastValue;
    let BisDead;
    let CisDead;
    let DrawisDead;
    let Bcount;
    let Bsize;
    let Bdraw;
    let drawT;
    let drawSize;
    let drawCount;
    let tape_array;
    let tape_arraySum;
    let zz;
    let last_otherCellophaneNums = [14]; //program上の組数の制限
    let last_targetAngles = [14];
    let rotateTime = 0
    let calculate =0;

    //クラスター分類する際に新たに追加した変数(2025.3.18)
    let clusters = 4;
    let clusterColors = [];
    let labels = [];
    let edgePixels = [];
    let n = 3;
    let iterations = 3;
    let dilationSize = 2;
    let lastCluster;
    let sliderCluster;
    let copyimg; // imgをコピーした画像
    let inputCluster;
    let cmd;
    let radio;
    let clusterCount;
    let clusterCount1;
    let rAfterak;
    let gAfterak;
    let bAfterak;
    let rotateInputV
    let Cluster1isDead;
    let changeisDead;

    // エッジ検出の際に, 検出の強度をコントロールする変数
    let thresholds;
    let lasthreshold;
    let edgieSlider;

    // 補助線の作成を判定するbox
    let lineradio;

    //HSV色空間での表示の為の変数
    let hAfter1;
    let sAfter1;
    let vAfter1;
    let hAfter2;
    let sAfter2;
    let vAfter2;
    let hAfterak;
    let sAfterak;
    let vAfterak;
    //HSV色空間の為の位置情報の獲得
    let x_1;
    let y_1;
    let xdata = [];
    let ydata = [];
    //グラフの表示変更のためのid識別の変数
    let graphParent ;
    // 強度を加味する為の変数
    let rTable;
    let Intensity_all; // ダウンロードした光源における光強度値を受け取る変数
    let Intensity_all_box =[]; // 光源の各波長の強度を受け取る配列
    let Intensity_all_now;
    let Intensity_slider;
    let R_all=[]; //補正データを受け取る配列
    let R_os = [];

    let K;
    let spey;
    let speyBox =[]

    // レイア―表現の為に
    let radioLayer;
    let copyimg2, copyimg3,copyimg4;
    let labels1 =[]
    let labels2 =[] 
    let labels3= [];
    let A,B,C;
    let prevRadioLayerValue = "";
    let indexTotal = []
    let counts;
    let keys;
    let colorCal = false;
    let colorPaint = false;
    let jPoint;
    let edgePixels1,edgePixels2,edgePixels3;
    let keyToIndex;
    let currentValue
    let onoffRadio;

    // 各レイヤーにて変数を保存する為の配列・変数
    let grid1 
    let grid2 
    let grid3 
    let getgridColabNum1=0;
    let getgridColabNum2=0;
    let getgridColabNum3=0;
    let num1 =1;
    let num2 =1;
    let num3 =1;
    let num11 =1;
    let num22 =1;
    let num33 =1;


// 初期値やシミュレーションの設定
function initValue() {

    // テーブルからそれぞれのデータを取得
    cmfRowNum = cmfTable.getRowCount();
    waveLengthArr = cmfTable.getColumn("wave-length")
    waveLengthArr = waveLengthArr.map(str => parseInt(str, 10));
    xLambda = cmfTable.getColumn("x(lambda)")
    yLambda = cmfTable.getColumn("y(lambda)")
    zLambda = cmfTable.getColumn("z(lambda)")
    osRowNum = osTable.getRowCount();
    osArr = osTable.getColumn("optical-strength")
    osArrOrigin = osTable.getColumn("optical-strength")
    dArr = dTable.getColumn("d")
    dRowNum = dTable.getRowCount();
    R_all = rTable.getColumn("optical-strength")

    // xyzを格納する配列の初期化
    for (let i = 0; i < osRowNum; i++) {
        xArrAfter.push(0);
        yArrAfter.push(0);
        zArrAfter.push(0);
        xArrBefore.push(0);
        yArrBefore.push(0);
        zArrBefore.push(0);
        Intensity_all_box.push(0);
        R_os.push(0);
    }

    colabNum = 0
    precolabNum = colabNum;
    cellophaneNum = 0

    //分割計算する際に必要な配列
    for(let n=1; n<=15;n++){
        last_otherCellophaneNums[n-1]=1;  
        last_targetAngles[n-1]=1; 
    }
    // クラスター分類の際のsetup
    colorMode(RGB, 255, 255, 255);
    copyimg = img2.get(); // 元画像をコピー
    copyimg2 = img3.get(); // 元画像をコピー
    copyimg3 = img4.get(); // 元画像をコピー
    clusterCount=0;
    clusterCount1=0;
    Cluster1isDead = false;
    changeisDead = false;
    document.getElementById("mainSpectrumGraphParent").style.display = "block"; //On
    document.getElementById("mainSpectrumGraphParent0").style.display = "none"; //OFf
}

//スライダーやラジオボタンを作成する処理
function createSliderandRadio(){
    slider = createSlider(10,400,75);//テープの幅を決定するslider
    slider.position(50,100);
    radio = createRadio();
    radio.option("normal");
    radio.option("画像塗分け");
    radio.selected("normal");
    radio.position(330,130);
    edgieSlider = createSlider(0,200,10);
    edgieSlider.position(50,120);
    lasthreshold = edgieSlider.value();
    lineradio = createRadio();
    lineradio.option("補助線あり")
    lineradio.option("補助線なし")
    lineradio.selected("補助線なし")
    lineradio.position(500,130);
    //レイヤ―表現の為に
    radioLayer=createRadio();
    radioLayer.option("第1レイヤー");
    radioLayer.option("第2レイヤー");
    radioLayer.option("第3レイヤー");
    radioLayer.option("総レイヤー");
    radioLayer.selected("第1レイヤー");
    radioLayer.position(230,100);
    currentValue = radioLayer.value();
    onoffRadio = createRadio();
    onoffRadio.option("Save") 
    onoffRadio.option("OFF")
    onoffRadio.selected("OFF");
    onoffRadio.position(200,130);
}
