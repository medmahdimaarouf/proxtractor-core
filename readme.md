
<p align="center">
  <a href="http://proxtractor.com/" target="blank"><img src="http://proxtractor.com/img/logo-small.svg" width="120" alt="Proxtractor Logo" /></a>
</p>

  <p align="center">A progressive <a href="http://nodejs.org" target="blank">Node.js</a> framework for building efficient and scalable web services automation applications.</p>

## Description

Proxtractor cloud for running automated web services

The CLI works with [schematics](https://github.com/angular/angular-cli/tree/master/packages/angular_devkit/schematics), and provides built in support from the schematics collection at [@proxtractor/proxtractor-schematics](https://github.com/proxtractor/proxtractor-schematics).

Read more [here](https://docs.proxtractor.com/cli/overview).

## Installation

```
$ npm install -g @proxtarctor/cli

```

## Pipe example should be

```
@PrxPipe({
    // required for task xml selector 
    name:"my-pipe",
})
export class MyPipe extends BaseDataPipe<DataNode>{

    accumulate(value:DataNode):void{

    }

    @Accumulator({name:"email",required:boolean})
    accumulateEmail(value:DataNode):void{
        //accumulate your nodeValue data fields/items.
        this.node.value = value;
    }
}
```

## Action example should be

```
@PrxAction({
    // required for task xml selector 
    selector:"my-action",
})
export class MyAction extends BaseAction<Agent>{

    @Option({name:string,required:boolean})
    //if the action hasn't data pipe , the action will be supposed as a mutation action.
    @Pipe()
    pipe:DataPipe;
    /*
        Task lifesycles to be implemented here .
    */
}
```
NB : - Action can have pipe class as a injected dependency 
     - Action should have driver agent type generic type.

## Task example should be
```
@PrxTask({
     /**
        This define the tasks switable drivers.
    */
    drivers:[
        
    ],
    /**
        This define the tasks hirarchy in xml format.
    */
    template:"robot.xml"
})
/*
 ** Task lifecylces **
OnInit          : Task initialized lifecycle
OnSuccess       : Task finished with success
OnDataRecived   : Data recived and beeing to pass to pipe .
OnError         : Task finish with error
*/
export MyTask implements OnInit , OnSuccess , OnDataRecived , OnError{

}
```
## Task template should be

```
<?xml version="1.0" encoding="UTF-8" ?>
<task>
    <title>Task title here</title>
    <description>
        <!-- Task description here -->
    </description>
    <version>1.0</version>
    <input>
        <schema>
        </schema>
    </input>
    <script>
        <pipe-selector>
            <!--
                The engine will affect each action return data to each pipe accumulator in key order.
                If you do not give a pipe accumulator key , the engine will use default pipe accumulator.
                If the key is not found , it will use argumented pipe accumulator.
                -->
            <action-selector pipe-option-key="value">
            </action-selector>
            <action-selector>
            </action-selector>
        </pipe-selector>
    </script>
</task>

```
## Proxtractor porject ( deprecated )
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
## Project schemantics ( to be updated in order of starter projects )

```
src
    pipes
        main.pipe.ts
    tasks
        main.task.ts
    robot.xml
    main.ts
.gitingore
proxtractor.json    
package.json  
tsconig.json  
readme.md
```

# Features 

Task Option Multi-selection value options ( example : button type in click puppeteer action .)

- ✔ Make action loader ( task template stack => make your own xml parser).
- ✔ Make task loader.
- ✔ make task xml parser.
- ✔ make a framwork logger ( log events => server logs + stdout logger => system logs) .
- ✕ make driver resolver .
    - ✕ make agent resolver.
    - ✕ make driver common tasks/pipes resolver.    
- ✕ make data schema resolver .
- ✕ make tasks/pipes register .
- ✕ make concret task script hirarchy ( this should be as a runner inputs) .
- ✕ make task runner .

##ATTENTION : 
- Proxtractor multi-driver is disabled by this way.
- Proxtractor json maniest files for drivers/projects.
- update module/driver diffs and annotation

@PrxModule({
    driver:{
        agent
    }
})


