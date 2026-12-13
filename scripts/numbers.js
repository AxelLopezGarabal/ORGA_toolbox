function swap(a, b){
    document.getElementById(a).checked = false
    document.getElementById(b).checked = true
    document.getElementById("inputValue").value = ""
}

changeInputs = () => {
    switch (document.getElementById("systems").value) {
        case "Exc":
            document.getElementById("inputDelta").style.display = "block"
            document.getElementById("inputPtF").style.display = "none"
            break;
        case "BSSPF":
            document.getElementById("inputDelta").style.display = "none"
            document.getElementById("inputPtF").style.display = "block"
            break;
        case "SMPF":
            document.getElementById("inputDelta").style.display = "none"
            document.getElementById("inputPtF").style.display = "block"
            break;
        case "ExcPF":
            document.getElementById("inputDelta").style.display = "block"
            document.getElementById("inputPtF").style.display = "block"
            break;
        default:
            document.getElementById("inputDelta").style.display = "none"
            document.getElementById("inputPtF").style.display = "none"
            break;
    }
}

function representar(value) {
    switch (document.getElementById("systems").value) {
        case "BSS":
            return toBSS(parseInt(value, 10), getNBits());
        case "SM":
            return toSM(parseInt(value, 10), getNBits());
        case "Ca2":
            return toCa2(parseInt(value, 10), getNBits());
        case "Exc":
            return toExceso(parseInt(value, 10), getDelta(), getNBits());
        case "BSSPF":
            return toPFBSS(parseInt(value, 10), getNBits());
        case "SMPF":
            return toPFSM(parseInt(value, 10), getNBits());
        case "ExcPF":
            return toPFExceso(parseInt(value, 10), getDelta(), getNBits());
        }
}

function interpretar(value){
    switch (document.getElementById("systems").value) {
        case "BSS":
            return fromBSS(value, getNBits());
        case "SM":
            return fromSM(value, getNBits());
        case "Ca2":
            return fromCa2(value, getNBits());
        case "Exc":
            return fromExceso(value,  getDelta(), getNBits());
        case "BSSPF":
            return fromBSSPF(value, getNBits(), getBitsF("inputPtF"));
        case "SMPF":
            return fromSMPF(value, getNBits(), getBitsF("inputPtF"));
        case "ExcPF":
            return fromExcesoPF(value, getNBits(), getDelta(), getBitsF("inputPtF"));
    }
}

function aplicarOperacion() {
    let es_representacion = document.getElementById(0).checked;
    let val = document.getElementById("inputValue").value;
    let desarrollo;
    if(val !== "" && (val.length == getNBits() || es_representacion)){
        if (es_representacion) {
            desarrollo = representar(val);
        }
        else if (!es_representacion) {//check if the input is a valid binary number
            if (!/^[01]+$/.test(val) || val.length > getNBits()) {
                alert("Por favor ingrese un numero binario valido");
                return;
            }
            desarrollo = interpretar(val);
        }
        let details = document.createElement("details");
        let summary = document.createElement("summary");
        summary.textContent = desarrollo[0];
        details.appendChild(summary);
        details.open = true;
        details.appendChild(createResultList(desarrollo.slice(1)));
        const resultado = document.getElementById("resultado");
        resultado.firstChild.open = false;
        resultado.insertBefore(details, resultado.firstChild);
    }
}

createResultList = (result) => {
    let ul = document.createElement("ul");
    result.forEach(item => {
        let li = document.createElement("li");
        li.className = "steps"
        if (Array.isArray(item)) {
            li.appendChild(createResultList(item));
        } else {
            li.innerHTML = katex.renderToString(item);
        }
        ul.appendChild(li);
    });
    return ul;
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
getNBits = () => {
    let nBits = document.getElementById("n_bits").value;
    if (nBits === "") {
        return 1;
    }
    return parseInt(nBits, 10);
}
suceciveDiv = (num) => {
    let result = [];
    if (num == 0) {result.push(num + " % " + 2 + " = " + (num % 2).toString() + " (de resto)\n")}
    while (num > 0) {
        result.push(num + " % " + 2 + " = " + (num % 2).toString() + " (de resto)\n")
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
        return ["fuera de rango(maximo valor Representable = " + (Math.pow(2, nBits) - 1) + ")"];
    }
    if (num < 0) {
        return ["fuera de rango(minimo valor Representable = 0)"];
    }
    return [
        "R_BSS(" + nBits + ")_(" + num + ") = ",
        "Mediante divisiones sucesivas:\n", 
        suceciveDiv(num), 
        "Resultado: R_BSS(" + nBits + ")_(" + num + ") = " + num.toString(2).padStart(nBits, '0')];
}
toSM = (num, nBits) => {
    if(num > Math.pow(2, nBits - 1) - 1) {
        return ["fuera de rango(maximo valor Representable = " + (Math.pow(2, nBits - 1) - 1) + ")"];
    }
    if (num < (Math.pow(2, nBits - 1) - 1) * -1) {
        return ["fuera de rango(minimo valor Representable = -" + (Math.pow(2, nBits - 1) - 1) + ")"];
    }
    if (num == 0) {
        return ["Resultado: R_SM(" + nBits + ")_(" + num + ") = " + "0" + num.toString(2).padStart(nBits - 1, '0')
        +" || " +
        "Resultado: R_SM(" + nBits + ")_(" + num + ") = " + "1" +  (Math.abs(num)).toString(2).padStart(nBits - 1, '0')];
    }
    if (num > 0) {
        return [
            "R_SM(" + nBits + ")_(" + num + ") = ",
            "represento la magnitud en BSS de "+ nBits+" -1 bits",
            "Mediante divisiones sucesivas",
            suceciveDiv(num),
            signSM(num), 
            "Resultado: R_SM(" + nBits + ")_(" + num + ") = " + "0" + num.toString(2).padStart(nBits - 1, '0')];
    } else {
        return [
            "R_SM(" + nBits + ")_(" + num + ") = ",
            "represento la magnitud en BSS de "+ nBits+" -1 bits",
            "Mediante divisiones sucesivas",
            suceciveDiv(Math.abs(num)), 
            signSM(num), 
            "Resultado: R_SM(" + nBits + ")_(" + num + ") = " + "1" +  (Math.abs(num)).toString(2).padStart(nBits - 1, '0')];
    }
}
toCa2 = (num, nBits) => {
    if(num > Math.pow(2, nBits - 1) - 1) {
        return ["fuera de rango(maximo valor Representable = " + (Math.pow(2, nBits - 1) - 1) + ")"];
    }
    if (num < (Math.pow(2, nBits - 1)) * -1) {
        return ["fuera de rango(minimo valor Representable = -" + (Math.pow(2, nBits - 1)) + ")"];
    }
    if (num >= 0) {
        return [
            "R_CA2(" + nBits + ")_(" + num + ") = ",
            "Mediante divisiones sucesivas",
            suceciveDiv(num), 
            justificarComplemento(num), 
            "Resultado: R_CA2(" + nBits + ")_(" + num + ") = " + "0" + num.toString(2).padStart(nBits - 1, '0')];
    } else {
        let inv = Math.abs(num).toString(2).padStart(nBits, '0').split('').map(bit => bit == '0' ? '1' : '0').join('');
        return [
            "R_CA2(" + nBits + ")_(" + num + ") = ",
            "represento el modulo de"+ num +"en BSS ",
            "Mediante divisiones sucesivas",
            suceciveDiv(Math.abs(num)), 
            justificarComplemento(num, inv)+ "\n",
            "Resultado: R_CA2(" + nBits + ")_(" + num + ") = " + complementar(inv)];
    }
}
toExceso = (num, delta, nBits) => {
    if(num > Math.pow(2, nBits) - 1 -delta) {
        return ["fuera de rango(maximo valor Representable = " + (Math.pow(2, nBits) - 1- delta) + ")"];
    }
    if(num < -delta) {
        return ["fuera de rango(minimo valor Representable = "+(-delta) + ")"];
    }
    if(delta === "") {
        return [
            "R_Exceso(" + nBits + ", "+delta +")_(" + num + ") = ",
            "Mediante divisiones sucesivas",
            suceciveDiv(num), 
            "Resultado: R_Exceso(" + nBits + ", 0)_(" + num + ") = " + num.toString(2).padStart(nBits, '0')];
    }
    let adjustedNum = num + parseInt(delta);
    if (adjustedNum < 0) {
        return ["fuera de rango(minimo valor Representable = 0 + delta)"];
    }
    return [
        "R_Exceso(" + nBits + ", "+delta+")_(" + num + ") = ",
        "Al numero ingresado se le suma el delta: " + num + " + " + delta + " = " + adjustedNum + "\n",
        "se procede a representar el numero ajustado en BSS:\n",
        "Mediante divisiones sucesivas",
        suceciveDiv(adjustedNum),
        "Resultado: R_Exceso(" + nBits + ", "+delta+")_(" + num + ") = " + adjustedNum.toString(2).padStart(nBits, '0')];
}

// PTO. Fijo

toPFBSS = (num, nBits) => {
    if (getBitsF("inputPtF") != "" && getBitsF("inputPtF") <= nBits) {
        let bitsF = getBitsF("inputPtF");
        if (num > (Math.pow(2, nBits) - 1) / Math.pow(2, bitsF)) {
            return ["fuera de rango(maximo valor Representable = " + ((Math.pow(2, nBits) - 1) / Math.pow(2, bitsF)) + ")"];
        }
        if (num < 0) {
            return ["fuera de rango(minimo valor Representable = 0)"];
        }
        return [
            "R_BSS(" + nBits + ", " + getBitsF("inputPtF") + ")_(" + num + ") = ",
            "Al numero ingresado se le multiplica por 2^" + bitsF + ": " + num + " * 2^" + bitsF + " = " + (num * Math.pow(2, bitsF)) + "\n",
            (is_float((num * Math.pow(2, getBitsF("inputPtF")))) ? "El resultado debe ser redondeado a " + Math.round(num * Math.pow(2, getBitsF("inputPtF"))) + "\n" : ""),
            "se procede a representar el numero ajustado en BSS:\n",
            "Mediante divisiones sucesivas",
            suceciveDiv(Math.round(num * Math.pow(2, getBitsF("inputPtF")))),
            "Resultado: R_BSS(" + nBits + ", " + getBitsF("inputPtF") + ")_(" + num + ") = " + 
                Math.round(num * Math.pow(2, getBitsF("inputPtF"))).toString(2).padStart(nBits, '0')];
    }
    return "-";
}
toPFSM = (num, nBits) => {
    if (getBitsF("inputPtF") != "" && getBitsF("inputPtF") <= nBits) {
        if(num > (Math.pow(2, nBits - 1) - 1) / Math.pow(2, getBitsF("inputPtF"))) {
            return ["fuera de rango(maximo valor Representable = " + (Math.pow(2, nBits - 1) - 1) / Math.pow(2, getBitsF("inputPtF")) + ")"];
        }
        if (num < (Math.pow(2, nBits - 1) - 1) / Math.pow(2, getBitsF("inputPtF")) * -1) {
            return ["fuera de rango(minimo valor Representable = -" + (Math.pow(2, nBits - 1) - 1) / Math.pow(2, getBitsF("inputPtF")) + ")"];
        }
        if (num == 0) {
            return ["Resultado: R_SM(" + nBits + ", " + getBitsF("inputPtF") +")_(" + num + ") = " + "0" + num.toString(2).padStart(nBits - 1, '0')
        +" || " +
        "Resultado: R_SM(" + nBits + ", " + getBitsF("inputPtF") +")_(" + num + ") = " + "1" +  (Math.abs(num)).toString(2).padStart(nBits - 1, '0')];
        }
        if (num > 0) {
            return [
                "R_SM(" + nBits + ", " + getBitsF("inputPtF") + ")_(" + num + ") =",
                "Para representar el numero ingresado, se multiplica por 2^" + getBitsF("inputPtF") + ": " + num + " * 2^" + getBitsF("inputPtF") + " = " + (num * Math.pow(2, getBitsF("inputPtF"))) + "\n",
                (is_float((num * Math.pow(2, getBitsF("inputPtF")))) ? "El resultado debe ser redondeado a " + Math.round(num * Math.pow(2, getBitsF("inputPtF"))) + "\n" : "") +
                "se procede a representar el numero ajustado en SM:\n",
                "represento la magnitud en BSS de "+ nBits+" -1 bits",
                "Mediante divisiones sucesivas",
                suceciveDiv(Math.round(num * Math.pow(2, getBitsF("inputPtF")))),
                "Resultado: R_SM(" + nBits + ", " + getBitsF("inputPtF") + ")_(" + num + ") = " +
                    "0" +  Math.round(num * Math.pow(2, getBitsF("inputPtF"))).toString(2).padStart(nBits - 1, '0')];
        } else {
            return [
                "R_SM(" + nBits + ", " + getBitsF("inputPtF") + ")_(" + num + ") =",
                "Para representar el numero ingresado, se multiplica por 2^" + getBitsF("inputPtF") + ": " + num + " * 2^" + getBitsF("inputPtF") + " = " + (num * Math.pow(2, getBitsF("inputPtF"))) + "\n",
                (is_float((num * Math.pow(2, getBitsF("inputPtF")))) ? "El resultado debe ser redondeado a " + Math.round(num * Math.pow(2, getBitsF("inputPtF"))) + "\n" : ""),
                "se procede a representar el numero ajustado en SM:\n",
                "represento la magnitud en BSS de "+ nBits+" -1 bits",
                "Mediante divisiones sucesivas",
                suceciveDiv(Math.abs(Math.round(num * Math.pow(2, getBitsF("inputPtF"))))),
                "Resultado: R_SM(" + nBits + ", " + getBitsF("inputPtF") + ")_(" + num + ") = " +
                    "1" +  Math.abs(Math.round(num * Math.pow(2, getBitsF("inputPtF")))).toString(2).padStart(nBits - 1, '0')];
        }
    }
    return "-";
}
toPFExceso = (num, delta, nBits) => {
    if (getBitsF("inputPtF") != "" && getBitsF("inputPtF") <= nBits) {
        let bitsF = getBitsF("inputPtF");
        if(num > (Math.pow(2, nBits) - 1 -delta) / Math.pow(2, bitsF)) {
            return ["fuera de rango(maximo valor Representable = " + ((Math.pow(2, nBits) - 1- delta) / Math.pow(2, bitsF)) + ")"];
        }
        if(num < (-delta)) {
            return ["fuera de rango(minimo valor Representable = "+(-delta) + ")"];
        }
        if(delta === "") {
            return [
                "R_BSS(" + nBits + ", " + getBitsF("inputPtF") + ")_(" + num + ") = ",
                "Para representar el numero ingresado, se multiplica por 2^" + getBitsF("inputPtF") + ": " + num + " * 2^" + getBitsF("inputPtF") + " = " + (num * Math.pow(2, getBitsF("inputPtF"))) + "\n",
                (is_float((num * Math.pow(2, getBitsF("inputPtF")))) ? "El resultado debe ser redondeado a " + Math.round(num * Math.pow(2, getBitsF("inputPtF"))) + "\n" : "") +
                "se procede a representar el numero ajustado en BSS:\n",
                suceciveDiv(Math.round(num * Math.pow(2, getBitsF("inputPtF")))),
                "Resultado: R_BSS(" + nBits + ", " + getBitsF("inputPtF") + ")_(" + num + ") = " +
                    Math.round(num * Math.pow(2, getBitsF("inputPtF"))).toString(2).padStart(nBits, '0')];
        }
        let adjustedNum = (num + delta) * Math.pow(2, getBitsF("inputPtF"));
        if (adjustedNum < 0) {
            return ["fuera de rango(minimo valor Representable = 0 + delta)"];
        }
        return [
            "R_Exc(" + nBits + ", " + getBitsF("inputPtF") + ")_(" + num + ") =",
            "Al numero ingresado se le suma el delta: " + num + " + " + delta + " = " + (num + delta).toFixed(2) + "\n",
            "Luego se multiplica por 2^" + getBitsF("inputPtF") + ": " + (num + delta).toFixed(2) + " * 2^" + getBitsF("inputPtF") + " = " + adjustedNum.toFixed(2) + "\n",
            (is_float(adjustedNum) ? "El resultado debe ser redondeado a " + Math.round(adjustedNum) + "\n" : ""),
            "se procede a representar el numero ajustado en BSS:\n",
            suceciveDiv(Math.round(adjustedNum)),
            "Resultado: R_Exc(" + nBits + ", " + getBitsF("inputPtF") + ")_(" + num + ") = " +
                Math.round(adjustedNum).toString(2).padStart(nBits, '0')];
    }
    return "-";
}

// interpretacion
fromBSS = (chain, nBits) => {
    let teorema = "";
    let aplicado = "";
    chain.split('').forEach((bit, index) => {
        teorema += bit + " \\cdot 2^{" + (nBits - index - 1) + "} + ";
        if (bit === '1') {
            aplicado += Math.pow(2, (nBits - index - 1)) + " + ";
        }
    });
    teorema = teorema.slice(0, -3);
    aplicado = chain.split('').every(elem => elem == '0') ? aplicado = 0 : aplicado.slice(0, -3);
    return [
        "I_BSS("+nBits+")_("+chain+") = ",
        "Teorema: " + teorema +"\n", 
        "Aplicado: " + aplicado +"\n",
        "Resultado: I_{BSS ("+nBits+")} ("+chain+") = " + parseInt(chain, 2).toString(10) + "\n"];
}
fromSM = (chain, nBits) => {
    let teorema = "";
    let aplicado = "";
    let signo = chain[0] === '1' ? -1 : 1;
    Array.from(chain.slice(1).toString(2)).forEach((bit, index) => {
        teorema += bit + " \\cdot 2^{" + (nBits - index - 2) + "} + ";
        if (bit === '1') {
            aplicado += Math.pow(2, (nBits - index - 2)) + " + ";
        }
    });
    teorema = "\\left(-1\\right)^" + chain[0] + "\\cdot \\left(" + teorema.slice(0, -3) + "\\right)";
    aplicado = signo + " \\cdot (" + aplicado.slice(0, -3) + ")";
    return  [
        "I_SM("+nBits+")_("+chain+") =",
        "Teorema: " + teorema+"\n" , 
        "Aplicado: " + aplicado + "\n", 
        "Resultado: I_{SM("+nBits+")} ("+chain+") = " + (signo * parseInt(chain.slice(1), 2).toString(10))]
}
fromCa2 = (chain, nBits) => {
    let teorema = "";
    let aplicado = "";
    let signo = chain[0] === '1' ? -1 : 1;
    if (signo === -1) {
        let inv = complementar(chain.split('').map(bit => bit === '0' ? '1' : '0').join(''));
        Array.from(inv.toString(2)).forEach((bit, index) => {
            teorema += bit + " \\cdot 2^{" + (nBits - index - 1) + "} + ";
            if (bit === '1') {
                aplicado += Math.pow(2, (nBits - index - 1)) + " + ";
            }
        });
        teorema = "\\left(-1\\right) \\cdot \\left(" + teorema.slice(0, -3) + "\\right)";
        aplicado = signo + " \\cdot (" + aplicado.slice(0, -3) + ")";
        return [
            "I_Ca2("+nBits+")_("+chain+") =",
            "\\text{Dado que la cadena tiene el bit de signo en 1 hay que complementar la cadena:}",  
            "\\text{Cadena invertida}",
            chain + " => " + chain.split('').map(bit => bit === '0' ? '1' : '0').join(''),
            "\\text{Se incrementa la cadena en 1}", 
            chain.split('').map(bit => bit === '0' ? '1' : '0').join('') + " +1 = " + inv,
            "Teorema: " + teorema, 
            "Aplicado: " + aplicado,
            "Resultado: I_{Ca2("+nBits+")} ("+chain+") = " + (signo * parseInt(inv, 2).toString(10))
        ]
    }
    else {
        Array.from(chain.toString(2)).forEach((bit, index) => {
            teorema += bit + " \\cdot 2^{" + (nBits - index - 1) + "} + ";
            if (bit === '1') {
                aplicado += Math.pow(2, (nBits - index - 1)) + " + ";
            }
        });
        teorema = teorema.slice(0, -3);
        aplicado = aplicado.slice(0, -3);
        return [
            "I_Ca2("+nBits+")_("+chain+") =",
            "Teorema: " + teorema, 
            "Aplicado: " + aplicado,
            "Resultado: I_{Ca2("+nBits+")} ("+chain+") = " + (signo * parseInt(chain, 2).toString(10))
        ]
    }
};
fromExceso = (chain, delta, nBits) => {
    let teorema = "";
    let aplicado = "";
    Array.from(chain.toString(2)).forEach((bit, index) => {
        teorema += bit + " \\cdot 2^{" + (nBits - index - 1) + "} + ";
        if (bit === '1') {
            aplicado += Math.pow(2, (nBits - index - 1)) + " + ";
        }
    });
    teorema = teorema.slice(0, -3);
    aplicado = aplicado.slice(0, -3);
    return [
        "I_Exc("+nBits+", "+ delta +")_("+chain+") =",
        "Teorema: " + teorema,
        "Aplicado: " + aplicado + " - " + delta,
        "Resultado:  I_{Exc("+nBits+", "+ delta +")} ("+chain+") = " + (parseInt(chain, 2).toString(10) - delta)
    ]
};
fromBSSPF = (chain, nBits, bitsF) => {
    let teorema = "";
    let aplicado = "";
    Array.from(chain.toString(2)).forEach((bit, index) => {
        teorema += bit + " \\cdot 2^{" + (nBits - index - 1) + "} + ";
        if (bit === '1') {
            aplicado += Math.pow(2, (nBits - index - 1)) + " + ";
        }
    });
    teorema = teorema.slice(0, -3);
    aplicado = aplicado.slice(0, -3);
    return [
        "I_BSS("+nBits+")_("+chain+", "+bitsF+") =",
        "Teorema: \\frac {" + teorema + "} {2^{" + bitsF+ "}}",
        "Aplicado: \\frac {(" + aplicado  + ")}{ "+Math.pow(2, bitsF) +"}" , 
        "Resultado: I_{BSS("+nBits+")} ("+chain+", "+bitsF+") = " + parseInt(chain, 2).toString(10) / Math.pow(2, bitsF)
    ]
}
fromSMPF =(chain, nBits, bitsF) => {
    let teorema = "";
    let aplicado = "";
    let signo = chain[0] === '1' ? -1 : 1;

    Array.from(chain.slice(1).toString(2)).forEach((bit, index) => {
        teorema += bit + " \\cdot 2^{" + (nBits - index - 1) + "} + ";
        if (bit === '1') {
            aplicado += Math.pow(2, (nBits - index - 2)) + " + ";
        }
    });
    teorema = "(-1)^" + chain[0] + " * (" + teorema.slice(0, -3) + ")";
    aplicado = signo + " \\cdot (" + aplicado.slice(0, -3) + ")";
    return [
        "I_SM("+nBits+", "+bitsF+")_("+chain+") =",
        "Teorema: \\frac {"+ teorema +"} {2^{"+ bitsF+ "}}", 
        "Aplicado: \\frac {" + aplicado + "} {"+Math.pow(2, bitsF)+"}",
        "Resultado: I_{SM("+nBits+", "+bitsF+")} ("+chain+") = " + (signo * parseInt(chain.slice(1), 2).toString(10)) / Math.pow(2, bitsF)
    ]
}
fromExcesoPF = (chain, nBits, delta, bitsF) => {
    let teorema = "";
    let aplicado = "";
    Array.from(chain.toString(2)).forEach((bit, index) => {
        teorema += bit + " \\cdot 2^{" + (nBits - index - 1) + "} + ";
        if (bit === '1') {
            aplicado += Math.pow(2, (nBits - index - 1)) + " + ";
        }
    });
    teorema = teorema.slice(0, -3);
    aplicado = aplicado.slice(0, -3);
    return [
        "I_Exc("+nBits+", "+delta+", "+bitsF+")_("+chain+") =",
        "Teorema: \\frac {" + teorema + " - "+delta+"} {2^{"+bitsF+"}}",
        "Aplicado:\\frac {" + aplicado + " - " + delta + "} {"+Math.pow(2, bitsF)+"}" ,
        "Resultado: I_{Exc("+nBits+", "+delta+", "+bitsF+")} ("+chain+") = " + (parseInt(chain, 2).toString(10) - delta) / Math.pow(2, bitsF)
    ]
}