function swap(a, b){
    document.getElementById(a).checked = false
    document.getElementById(b).checked = true
    document.getElementById("inputValue").value = ""
}

function aplicarOperacion() {
    let es_representacion = document.getElementById(0).checked;
    let val = document.getElementById("inputValue").value;
    if (es_representacion && val !== "") {
        if (!/^-?\d+$/.test(val)) {
            alert("Por favor ingrese un numero entero valido");
            return;
        }
        document.getElementById("bssOutput").innerText = toBSS(parseInt(val, 10), getNBits());
        document.getElementById("smOutput").innerText = toSM(parseInt(val, 10), getNBits());
        document.getElementById("ca2Output").innerText = toCa2(parseInt(val, 10), getNBits());
        document.getElementById("excesoOutput").innerText = toExceso(parseInt(val, 10), getDelta(), getNBits());
        document.getElementById("bssPFOutput").innerText = toPFBSS(parseFloat(val), getNBits());
        document.getElementById("smPFOutput").innerText = toPFSM(parseFloat(val), getNBits());
        document.getElementById("excesoPFOutput").innerText = toPFExceso(parseFloat(val), getDeltaPF(), getNBits());
    }
    else if (!es_representacion && val !== "") {//check if the input is a valid binary number
        if (!/^[01]+$/.test(val)) {
            alert("Por favor ingrese un numero binario valido");
            return;
        }
        if (val.length == getNBits()) {
            document.getElementById("bssOutput").innerText = fromBSS(val, getNBits());
            document.getElementById("smOutput").innerText = fromSM(val, getNBits());
            document.getElementById("ca2Output").innerText = fromCa2(val, getNBits());
            document.getElementById("excesoOutput").innerText = fromExceso(val,  getDelta(), getNBits());
            document.getElementById("bssPFOutput").innerText = fromBSSPF(val, getNBits(), getBitsF("inputPtF"));
            document.getElementById("smPFOutput").innerText = fromSMPF(val, getNBits(), getBitsF("inputPtF"));
            document.getElementById("excesoPFOutput").innerText = fromExcesoPF(val, getNBits(), getDeltaPF(), getBitsF("inputPtF"));
        }
    }
}

//AUXILIARES
is_float = (n) => {
  return typeof n === 'number' && !Number.isInteger(n) && !Number.isNaN(n);
}

getDelta = () => {
    let delta = document.getElementById("inputDelta").value;
    if (delta === "") {
        return 0;
    }
    return parseInt(delta, 10);
}

getBitsF = (id) => {
    return (document.getElementById(id).value === "") ? 0 : parseFloat(document.getElementById(id).value, 10);
}

getDeltaPF = () => {
    let delta = document.getElementById("inputPtFDelta").value;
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

suceciveDiv = (num) => {
    let result = "Mediante divisiones sucesivas:\n";
    while (num > 0) {
        result = result + num + " / " + 2 + " = " + (num % 2).toString() + "\n";
        num = Math.floor(num / 2);
    }
    return result;
}

signSM = (num) => {
    if (num >= 0) {
        return "Dada que el numero es positivo, el bit de signo es 0 \n";
    } else {
        return "Dada que el numero es negativo, el bit de signo es 1 \n";
    }
}

justificarComplemento = (num, inv) => {
    if (num >= 0) {
        return "Dado que el numero es positivo, se representa igual a BSS \n";
    } else {
        return "Dado que el numero es negativo, el bit de signo es 1 \n" +
            "Se obtiene el complemento a 1 del valor absoluto del numero: \n" +
            Math.abs(num).toString(2).padStart(getNBits() - 1, '0') + " -> " +
            inv + "\n" +
            "Se suma 1 al resultado anterior: \n" +
            inv + " + 1 = " + complementar(inv) + "\n"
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

// ENTEROS

toBSS = (num, nBits) => {
    if(num > Math.pow(2, nBits) - 1) {
        return "fuera de rango(maximo valor Representable = " + (Math.pow(2, nBits) - 1) + ")";
    }
    if (num < 0) {
        return "fuera de rango(minimo valor Representable = 0)";
    }
    return suceciveDiv(num) + "Resultado: R_BSS(" + nBits + ")_(" + num + ") = " + num.toString(2).padStart(nBits, '0');
}

toSM = (num, nBits) => {
    if(num > Math.pow(2, nBits - 1) - 1) {
        return "fuera de rango(maximo valor Representable = " + (Math.pow(2, nBits - 1) - 1) + ")";
    }
    if (num < (Math.pow(2, nBits - 1) - 1) * -1) {
        return "fuera de rango(minimo valor Representable = -" + (Math.pow(2, nBits - 1) - 1) + ")";
    }
    if (num == 0) {
        return "0".padStart(nBits - 1, '0') +" || " +"1".padStart(nBits - 1, '0');
    }
    if (num > 0) {
        return suceciveDiv(num) + signSM(num) + "Resultado: R_SM(" + nBits + ")_(" + num + ") = " + "0" + num.toString(2).padStart(nBits - 1, '0');
    } else {
        return suceciveDiv(Math.abs(num)) + signSM(num) + "Resultado: R_SM(" + nBits + ")_(" + num + ") = " + "1" +  
        (Math.abs(num)).toString(2).padStart(nBits - 1, '0');
    }
}

toCa2 = (num, nBits) => {
    if(num > Math.pow(2, nBits - 1) - 1) {
        return "fuera de rango(maximo valor Representable = " + (Math.pow(2, nBits - 1) - 1) + ")";
    }
    if (num < (Math.pow(2, nBits - 1)) * -1) {
        return "fuera de rango(minimo valor Representable = -" + (Math.pow(2, nBits - 1)) + ")";
    }
    if (num >= 0) {
        return suceciveDiv(num) + justificarComplemento(num) + "Resultado: R_CA2(" + nBits + ")_(" + num + ") = " + "0" + num.toString(2).padStart(nBits - 1, '0');
    } else {
        let inv = Math.abs(num).toString(2).padStart(nBits, '0').split('').map(bit => bit == '0' ? '1' : '0').join('');
       return suceciveDiv(Math.abs(num)) + justificarComplemento(num, inv)+ "\nResultado: R_CA2(" + nBits + ")_(" + num + ") = " + complementar(inv);
    }
}

toExceso = (num, delta, nBits) => {
    if(num > Math.pow(2, nBits) - 1 -delta) {
        return "fuera de rango(maximo valor Representable = " + (Math.pow(2, nBits) - 1- delta) + ")";
    }
    if(num < -delta) {
        return "fuera de rango(minimo valor Representable = "+(-delta) + ")";
    }
    if(delta === "") {
        return suceciveDiv(num) + "Resultado: R_Exceso(" + nBits + ", 0)_(" + num + ") = " + num.toString(2).padStart(nBits, '0');
    }
    let adjustedNum = num + parseInt(delta);
    if (adjustedNum < 0) {
        return "fuera de rango(minimo valor Representable = 0 + delta)";
    }
    return "Al numero ingresado se le suma el delta: " + num + " + " + delta + " = " + adjustedNum + "\n" +
    "se procede a representar el numero ajustado en BSS:\n" +
    suceciveDiv(adjustedNum) + 
    "Resultado: R_Exceso(" + nBits + ")_(" + num + ") = " + adjustedNum.toString(2).padStart(nBits, '0');
}

// PTO. Fijo

toPFBSS = (num, nBits) => {
    if (getBitsF("inputPtF") != "" && getBitsF("inputPtF") <= nBits) {
        let bitsF = getBitsF("inputPtF");
        if (num > (Math.pow(2, nBits) - 1) / Math.pow(2, bitsF)) {
            return "fuera de rango(maximo valor Representable = " + ((Math.pow(2, nBits) - 1) / Math.pow(2, bitsF)) + ")";
        }
        if (num < 0) {
            return "fuera de rango(minimo valor Representable = 0)";
        }
        return "Al numero ingresado se le multiplica por 2^" + bitsF + ": " + num + " * 2^" + bitsF + " = " + (num * Math.pow(2, bitsF)) + "\n" +
        (is_float((num * Math.pow(2, getBitsF("inputPtF")))) ? "El resultado debe ser redondeado a " + Math.round(num * Math.pow(2, getBitsF("inputPtF"))) + "\n" : "") +
        "se procede a representar el numero ajustado en BSS:\n" +
        suceciveDiv(Math.round(num * Math.pow(2, getBitsF("inputPtF")))) + 
        "Resultado: R_PFBSS(" + nBits + ", " + getBitsF("inputPtF") + ")_(" + num + ") = " +
        Math.round(num * Math.pow(2, getBitsF("inputPtF"))).toString(2).padStart(nBits, '0');
    }
    return "-";
}

toPFSM = (num, nBits) => {
    if (getBitsF("inputPtF") != "" && getBitsF("inputPtF") <= nBits) {
        if(num > (Math.pow(2, nBits - 1) - 1) / Math.pow(2, getBitsF("inputPtF"))) {
            return "fuera de rango(maximo valor Representable = " + (Math.pow(2, nBits - 1) - 1) / Math.pow(2, getBitsF("inputPtF")) + ")";
        }
        if (num < (Math.pow(2, nBits - 1) - 1) / Math.pow(2, getBitsF("inputPtF")) * -1) {
            return "fuera de rango(minimo valor Representable = -" + (Math.pow(2, nBits - 1) - 1) / Math.pow(2, getBitsF("inputPtF")) + ")";
        }
        if (num == 0) {
            return "0".padStart(nBits - 1, '0') +" || " +"1".padStart(nBits - 1, '0');
        }
        if (num > 0) {
            return "Para representar el numero ingresado, se multiplica por 2^" + getBitsF("inputPtF") + ": " + num + " * 2^" + getBitsF("inputPtF") + " = " + (num * Math.pow(2, getBitsF("inputPtF"))) + "\n" +
            (is_float((num * Math.pow(2, getBitsF("inputPtF")))) ? "El resultado debe ser redondeado a " + Math.round(num * Math.pow(2, getBitsF("inputPtF"))) + "\n" : "") +
            "se procede a representar el numero ajustado en SM:\n" +
            suceciveDiv(Math.round(num * Math.pow(2, getBitsF("inputPtF")))) + 
            "Resultado: R_PFSM(" + nBits + ", " + getBitsF("inputPtF") + ")_(" + num + ") = " +
            "0" +  Math.round(num * Math.pow(2, getBitsF("inputPtF"))).toString(2).padStart(nBits - 1, '0');
        } else {
            return "Para representar el numero ingresado, se multiplica por 2^" + getBitsF("inputPtF") + ": " + num + " * 2^" + getBitsF("inputPtF") + " = " + (num * Math.pow(2, getBitsF("inputPtF"))) + "\n" +
            (is_float((num * Math.pow(2, getBitsF("inputPtF")))) ? "El resultado debe ser redondeado a " + Math.round(num * Math.pow(2, getBitsF("inputPtF"))) + "\n" : "") +
            "se procede a representar el numero ajustado en SM:\n" +
            suceciveDiv(Math.abs(Math.round(num * Math.pow(2, getBitsF("inputPtF"))))) + 
            "Resultado: R_PFSM(" + nBits + ", " + getBitsF("inputPtF") + ")_(" + num + ") = " +
            "1" +  Math.abs(Math.round(num * Math.pow(2, getBitsF("inputPtF")))).toString(2).padStart(nBits - 1, '0');
        }
    }
    return "-";
}

toPFExceso = (num, delta, nBits) => {
    if (getBitsF("inputPtF") != "" && getBitsF("inputPtF") <= nBits) {
        let bitsF = getBitsF("inputPtF");
        if(num > (Math.pow(2, nBits) - 1 -delta) / Math.pow(2, bitsF)) {
            return "fuera de rango(maximo valor Representable = " + ((Math.pow(2, nBits) - 1- delta) / Math.pow(2, bitsF)) + ")";
        }
        if(num < (-delta)) {
            return "fuera de rango(minimo valor Representable = "+(-delta) + ")";
        }
        if(delta === "") {
            return "Para representar el numero ingresado, se multiplica por 2^" + getBitsF("inputPtF") + ": " + num + " * 2^" + getBitsF("inputPtF") + " = " + (num * Math.pow(2, getBitsF("inputPtF"))) + "\n" +
            (is_float((num * Math.pow(2, getBitsF("inputPtF")))) ? "El resultado debe ser redondeado a " + Math.round(num * Math.pow(2, getBitsF("inputPtF"))) + "\n" : "") +
            "se procede a representar el numero ajustado en BSS:\n" +
            suceciveDiv(Math.round(num * Math.pow(2, getBitsF("inputPtF")))) + 
            "Resultado: R_PFBSS(" + nBits + ", " + getBitsF("inputPtF") + ")_(" + num + ") = " +
            Math.round(num * Math.pow(2, getBitsF("inputPtF"))).toString(2).padStart(nBits, '0');
        }
        let adjustedNum = (num + delta) * Math.pow(2, getBitsF("inputPtF"));
        if (adjustedNum < 0) {
            return "fuera de rango(minimo valor Representable = 0 + delta)";
        }
        return "Al numero ingresado se le suma el delta: " + num + " + " + delta + " = " + (num + delta).toFixed(2) + "\n" +
        "Luego se multiplica por 2^" + getBitsF("inputPtF") + ": " + (num + delta).toFixed(2) + " * 2^" + getBitsF("inputPtF") + " = " + adjustedNum.toFixed(2) + "\n" +
        (is_float(adjustedNum) ? "El resultado debe ser redondeado a " + Math.round(adjustedNum) + "\n" : "") +
        "se procede a representar el numero ajustado en BSS:\n" +
        suceciveDiv(Math.round(adjustedNum)) + 
        "Resultado: R_PFExceso(" + nBits + ", " + getBitsF("inputPtF") + ")_(" + num + ") = " +
        Math.round(adjustedNum).toString(2).padStart(nBits, '0');
    }
    return "-";
}

// interpretacion
fromBSS = (chain, nBits) => {
    let result = [];
    let teorema = "";
    let aplicado = "";
    Array.from(chain.toString(2)).forEach((bit, index) => {
        teorema += bit + " * 2^" + (nBits - index - 1) + " + ";
        if (bit === '1') {
            aplicado += Math.pow(2, (nBits - index - 1)) + " + ";
        }
    });
    teorema = teorema.slice(0, -3);
    aplicado = aplicado.slice(0, -3);
    result.push("Teorema: " + teorema, result.join("\n"), "Aplicado: " + aplicado, result.join("\n"));
    return result.push("Resultado: " + parseInt(chain, 2).toString(10)), result.join("\n");
}

fromSM = (chain, nBits) => {
    let result = [];
    let teorema = "";
    let aplicado = "";
    let signo = chain[0] === '1' ? -1 : 1;

    Array.from(chain.slice(1).toString(2)).forEach((bit, index) => {
        teorema += bit + " * 2^" + (nBits - index - 2) + " + ";
        if (bit === '1') {
            aplicado += Math.pow(2, (nBits - index - 2)) + " + ";
        }
    });
    teorema = "(-1)^" + chain[0] + " * (" + teorema.slice(0, -3) + ")";
    aplicado = signo + " * (" + aplicado.slice(0, -3) + ")";
    result.push("Teorema: " + teorema, result.join("\n"), "Aplicado: " + aplicado, result.join("\n"));
    return result.push("Resultado: " + (signo * parseInt(chain.slice(1), 2).toString(10))), result.join("\n");
}
fromCa2 = (chain, nBits) => {
    let result = [];
    let teorema = "";
    let aplicado = "";
    let signo = chain[0] === '1' ? -1 : 1;
    if (signo === -1) {
        let inv = complementar(chain.split('').map(bit => bit === '0' ? '1' : '0').join(''));
        Array.from(inv.toString(2)).forEach((bit, index) => {
            teorema += bit + " * 2^" + (nBits - index - 1) + " + ";
            if (bit === '1') {
                aplicado += Math.pow(2, (nBits - index - 1)) + " + ";
            }
        });
        teorema = "(-1) * (" + teorema.slice(0, -3) + ")";
        aplicado = signo + " * (" + aplicado.slice(0, -3) + ")";
        result.push("" + chain + " -> " + chain.split('').map(bit => bit === '0' ? '1' : '0').join('') + " +1 -> " + inv + "\n", "Teorema: " + teorema, result.join("\n"), "Aplicado: " + aplicado, result.join("\n"));
        return result.push("Resultado: " + (signo * parseInt(inv, 2).toString(10))), result.join("\n");
    }
    else {
        Array.from(chain.toString(2)).forEach((bit, index) => {
            teorema += bit + " * 2^" + (nBits - index - 1) + " + ";
            if (bit === '1') {
                aplicado += Math.pow(2, (nBits - index - 1)) + " + ";
            }
        });
        teorema = teorema.slice(0, -3);
        aplicado = aplicado.slice(0, -3);
        result.push("Teorema: " + teorema, result.join("\n"), "Aplicado: " + aplicado, result.join("\n"));
        return result.push("Resultado: " + parseInt(chain, 2).toString(10)), result.join("\n");
    }
};

fromExceso = (chain, delta, nBits) => {
    let result = [];
    let teorema = "";
    let aplicado = "";
    Array.from(chain.toString(2)).forEach((bit, index) => {
        teorema += bit + " * 2^" + (nBits - index - 1) + " + ";
        if (bit === '1') {
            aplicado += Math.pow(2, (nBits - index - 1)) + " + ";
        }
    });
    teorema = teorema.slice(0, -3);
    aplicado = aplicado.slice(0, -3);
    result.push("Teorema: " + teorema, result.join("\n"), "Aplicado: " + aplicado + " - " + delta, result.join("\n"));
    return result.push("Resultado: " + (parseInt(chain, 2).toString(10) - delta)), result.join("\n");
};

fromBSSPF = (chain, nBits, bitsF) => {
    let result = [];
    let teorema = "";
    let aplicado = "";
    Array.from(chain.toString(2)).forEach((bit, index) => {
        teorema += bit + " * 2^" + (nBits - index - 1) + " + ";
        if (bit === '1') {
            aplicado += Math.pow(2, (nBits - index - 1)) + " + ";
        }
    });
    teorema = teorema.slice(0, -3);
    aplicado = aplicado.slice(0, -3);
    result.push("Teorema: " + teorema, result.join("\n"), "Aplicado: (" + aplicado  + ") / 2^" + bitsF, result.join("\n"));
    return result.push("Resultado: " + parseInt(chain, 2).toString(10) / Math.pow(2, bitsF)), result.join("\n");
}
fromSMPF =(chain, nBits, bitsF) => {
    let result = [];
    let teorema = "";
    let aplicado = "";
    let signo = chain[0] === '1' ? -1 : 1;

    Array.from(chain.slice(1).toString(2)).forEach((bit, index) => {
        teorema += bit + " * 2^" + (nBits - index - 2) + " + ";
        if (bit === '1') {
            aplicado += Math.pow(2, (nBits - index - 2)) + " + ";
        }
    });
    teorema = "(-1)^" + chain[0] + " * (" + teorema.slice(0, -3) + ")";
    aplicado = signo + " * (" + aplicado.slice(0, -3) + ")";
    result.push("Teorema: " + teorema, result.join("\n"), "Aplicado: (" + aplicado + ") / 2^" + bitsF, result.join("\n"));
    return result.push("Resultado: " + (signo * parseInt(chain.slice(1), 2).toString(10)) / Math.pow(2, bitsF)), result.join("\n");
}
fromExcesoPF = (chain, nBits, delta, bitsF) => {
    let result = [];
    let teorema = "";
    let aplicado = "";
    Array.from(chain.toString(2)).forEach((bit, index) => {
        teorema += bit + " * 2^" + (nBits - index - 1) + " + ";
        if (bit === '1') {
            aplicado += Math.pow(2, (nBits - index - 1)) + " + ";
        }
    });
    teorema = teorema.slice(0, -3);
    aplicado = aplicado.slice(0, -3);
    result.push("Teorema: " + teorema, result.join("\n"), "Aplicado: (" + aplicado + " - " + delta + ") / 2^"+ bitsF, result.join("\n"));
    return result.push("Resultado: " + (parseInt(chain, 2).toString(10) - delta) / Math.pow(2, bitsF)), result.join("\n");
}