
-Tasks.
    - Browsers tasks.
        - New Page
        - Close page.
        - Crawl
        - Crawl all.
        - Click
        - Download
        - Input
        - Hover
        - Text
        - Scroll

```
@Proxtarctor({
    /***
        This include proxtractor drivers layers .
            + Browser agent drivers.
                - proxtracor puppeteeur .
                - proxtractor selenium .
                - proxtractor Phantom .
                ...
            + Http agent drivers
                - proxtractor Axios .
                ...
    **/
    drivers:[],
    /***
        This include customized tasks + driver preefined tasks.
    **/
    tasks:[],
    /**
        This define the tasks hirarchy in xml format.
    */
    template:"robot.xml"
})
export class Project{
    /*
        Project lifesycles to be implemented here .
    */
}
```

****** Features *******

Task Option Multi-selection value options ( example : button type in click puppeteer action .)
Task option default value.
Task option validation ( not null , email , tel , decimal ....)

!!!!! Missed features !!!s!!!!!s

!! Looping tasks and conditional tasks are missed with this conception !!