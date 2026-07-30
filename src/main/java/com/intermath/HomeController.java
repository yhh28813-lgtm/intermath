package com.intermath;


import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;



@Controller
public class HomeController {



    // Página principal
    @GetMapping("/")
    public String inicio() {

        return "index";

    }




    // Libro de teoría
    @GetMapping("/teoria")
    public String teoria() {

        return "teoria";

    }





    // Calculadora matemática
    @GetMapping("/calculadora")
    public String calculadora() {

        return "calculadora";

    }



}