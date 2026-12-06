function swap(a, b){
    document.getElementById(a).checked = false
    document.getElementById(b).checked = true
}

function aplicarOperacion() {
    let es_representacion = document.getElementById(0).checked;
    let val = document.getElementById("inputValue").value;
    if (es_representacion) {
        document.getElementById("bssOutput").innerText = parseInt(val, 10) < 0? "fuera de rango(min value Representable = 0)" : parseInt(val, 10).toString(2);
        document.getElementById("smOutput").innerText = toSM(parseInt(val, 10));
        document.getElementById("ca2Output").innerText = toCa2(parseInt(val, 10));
        document.getElementById("excesoOutput").innerText = toExceso(parseInt(val, 10), document.getElementById("inputDelta").value);
    }
}

toSM = (num) => {
    if (num == 0) {
        return "00 || 10";
    }
    if (num > 0) {
        return "0" + num.toString(2);
    } else {
        return "1" +  (Math.abs(num)).toString(2);
    }
}

toCa2 = (num) => {
    if (num >= 0) {
        return "0" + num.toString(2);
    } else {
       let val = Math.abs(num).toString(2).split('').map(bit => bit === '0' ? '1' : '0').join('');
       return complementar("1" + val);
    }
}

complementar = (bin) => {
    let carry = 1;
    let result = '';
    for (let i = bin.length - 1; i >= 0; i--) {
        let bit = bin[i];
        if (bit === '1' && carry === 1) {
            result = '0' + result;
        } else if (bit === '0' && carry === 1) {
            result = '1' + result;
            carry = 0;
        } else {
            result = bit + result;
        }
    }
    if (carry === 1) {
        result = '1' + result;
    }
    return result;
}

toExceso = (num, delta) => {
    if(delta === "") {
        return num.toString(2);
    }
    let adjustedNum = num + parseInt(delta);
    if (adjustedNum < 0) {
        return "fuera de rango(min value Representable = 0 + delta)";
    }
    return adjustedNum.toString(2);
}