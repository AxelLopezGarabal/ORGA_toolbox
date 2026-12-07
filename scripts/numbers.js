function swap(a, b){
    document.getElementById(a).checked = false
    document.getElementById(b).checked = true
}

function aplicarOperacion() {
    let es_representacion = document.getElementById(0).checked;
    let val = document.getElementById("inputValue").value;
    if (es_representacion && val !== "") {
        document.getElementById("bssOutput").innerText = toBSS(parseInt(val, 10), getNBits());
        document.getElementById("smOutput").innerText = toSM(parseInt(val, 10), getNBits());
        document.getElementById("ca2Output").innerText = toCa2(parseInt(val, 10), getNBits());
        document.getElementById("excesoOutput").innerText = toExceso(parseInt(val, 10), getDelta(), getNBits());
    }
}

getDelta = () => {
    let delta = document.getElementById("inputDelta").value;
    if (delta === "") {
        return 0;
    }
    return parseInt(delta, 10);
}

getNBits = () => {
    let nBits = document.getElementById("n_bits").value;
    if (nBits === "") {
        return 1;
    }
    return parseInt(nBits, 10);
}

toBSS = (num, nBits) => {
    if(num > Math.pow(2, nBits) - 1) {
        return "fuera de rango(max value Representable = " + (Math.pow(2, nBits) - 1) + ")";
    }
    if (num < 0) {
        return "fuera de rango(min value Representable = 0)";
    }
    return num.toString(2).padStart(nBits, '0');
}

toSM = (num, nBits) => {
    if(num > Math.pow(2, nBits - 1) - 1) {
        return "fuera de rango(max value Representable = " + (Math.pow(2, nBits - 1) - 1) + ")";
    }
    if (num < -Math.pow(2, nBits - 1)) {
        return "fuera de rango(min value Representable = -" + Math.pow(2, nBits - 1) + ")";
    }
    if (num == 0) {
        return "0".padStart(nBits - 1, '0') +" || " +"1".padStart(nBits - 1, '0');
    }
    if (num > 0) {
        return "0" + num.toString(2).padStart(nBits - 1, '0');
    } else {
        return "1" +  (Math.abs(num)).toString(2).padStart(nBits - 1, '0');
    }
}

toCa2 = (num, nBits) => {
    if(num > Math.pow(2, nBits - 1) - 1) {
        return "fuera de rango(max value Representable = " + (Math.pow(2, nBits - 1) - 1) + ")";
    }
    if (num < -Math.pow(2, nBits - 1)) {
        return "fuera de rango(min value Representable = -" + Math.pow(2, nBits - 1) + ")";
    }
    if (num >= 0) {
        return "0" + num.toString(2).padStart(nBits - 1, '0');
    } else {
       let val = Math.abs(num).toString(2).padStart(nBits - 1, '0').split('').map(bit => bit === '0' ? '1' : '0').join('');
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

toExceso = (num, delta, nBits) => {
    if(num > Math.pow(2, nBits) - 1 -delta) {
        return "fuera de rango(max value Representable = " + (Math.pow(2, nBits) - 1- delta) + ")";
    }
    if(num < -delta) {
        return "fuera de rango(min value Representable = "+(-delta) + ")";
    }
    if(delta === "") {
        return num.toString(2).padStart(nBits, '0');
    }
    let adjustedNum = num + parseInt(delta);
    if (adjustedNum < 0) {
        return "fuera de rango(min value Representable = 0 + delta)";
    }
    return adjustedNum.toString(2).padStart(nBits, '0');
}