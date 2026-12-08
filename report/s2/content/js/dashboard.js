/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7952380952380952, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "03 Windows-660"], "isController": false}, {"data": [0.7, 500, 1500, "02 Microsoft 365"], "isController": true}, {"data": [0.16666666666666666, 500, 1500, "04 Edge-708"], "isController": false}, {"data": [0.6333333333333333, 500, 1500, "04 Edge-708-2"], "isController": false}, {"data": [0.9833333333333333, 500, 1500, "01 Головна сторінка-536"], "isController": false}, {"data": [1.0, 500, 1500, "01 Головна сторінка-566"], "isController": false}, {"data": [0.9833333333333333, 500, 1500, "01 Головна сторінка"], "isController": true}, {"data": [1.0, 500, 1500, "03 Windows"], "isController": true}, {"data": [0.16666666666666666, 500, 1500, "04 Edge"], "isController": true}, {"data": [1.0, 500, 1500, "02 Microsoft 365-647"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "04 Edge-708-0"], "isController": false}, {"data": [1.0, 500, 1500, "02 Microsoft 365-648"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "04 Edge-708-1"], "isController": false}, {"data": [1.0, 500, 1500, "02 Microsoft 365-581"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 300, 0, 0.0, 424.46666666666647, 20, 3103, 199.0, 1201.8000000000059, 1669.4499999999998, 2271.4000000000005, 5.280853385907163, 100.3868225105177, 7.457830185357954], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["03 Windows-660", 30, 0, 0.0, 117.63333333333335, 89, 274, 94.0, 181.9, 272.35, 274.0, 0.7485403463246669, 18.314798837579218, 0.9390867495883027], "isController": false}, {"data": ["02 Microsoft 365", 30, 0, 0.0, 548.0333333333334, 382, 809, 531.5, 760.4000000000001, 785.35, 809.0, 0.7388980566981109, 52.9767297141696, 2.5791679238196106], "isController": true}, {"data": ["04 Edge-708", 30, 0, 0.0, 1711.1333333333334, 984, 3103, 1636.5, 2266.0, 2728.9999999999995, 3103.0, 0.6991377301328362, 23.896991887089257, 2.4804368882544865], "isController": false}, {"data": ["04 Edge-708-2", 30, 0, 0.0, 746.3000000000001, 20, 2209, 775.5, 1045.6000000000001, 1664.4999999999993, 2209.0, 0.7147622224340036, 23.349597276160296, 0.8050381802153816], "isController": false}, {"data": ["01 Головна сторінка-536", 30, 0, 0.0, 130.2, 57, 935, 70.5, 213.5000000000001, 632.4999999999995, 935.0, 0.7299270072992701, 17.819699475364963, 0.7275509428223844], "isController": false}, {"data": ["01 Головна сторінка-566", 30, 0, 0.0, 27.666666666666668, 24, 59, 26.0, 35.30000000000001, 49.64999999999999, 59.0, 0.7465286418155577, 0.8639027739760116, 0.9591629392076843], "isController": false}, {"data": ["01 Головна сторінка", 30, 0, 0.0, 157.86666666666667, 82, 961, 101.0, 238.60000000000008, 657.3999999999996, 961.0, 0.7284559162761334, 18.626774283381494, 1.6620271865818421], "isController": true}, {"data": ["03 Windows", 30, 0, 0.0, 117.63333333333335, 89, 274, 94.0, 181.9, 272.35, 274.0, 0.7487832272557096, 18.320741490390617, 0.9393914576313491], "isController": true}, {"data": ["04 Edge", 30, 0, 0.0, 1711.1333333333334, 984, 3103, 1636.5, 2266.0, 2728.9999999999995, 3103.0, 0.699154023631406, 23.897548809690274, 2.480494695168846], "isController": true}, {"data": ["02 Microsoft 365-647", 30, 0, 0.0, 97.50000000000001, 61, 147, 86.0, 141.60000000000002, 145.35, 147.0, 0.7464357692020601, 2.436874665658978, 0.9259982800875818], "isController": false}, {"data": ["04 Edge-708-0", 30, 0, 0.0, 549.0333333333334, 206, 825, 540.0, 766.6, 809.6, 825.0, 0.7405396065266223, 0.6458026060822986, 0.977984760312014], "isController": false}, {"data": ["02 Microsoft 365-648", 30, 0, 0.0, 216.73333333333338, 153, 416, 200.0, 275.9, 340.6499999999999, 416.0, 0.7453416149068324, 5.278605395962733, 0.7375776397515528], "isController": false}, {"data": ["04 Edge-708-1", 30, 0, 0.0, 414.7000000000001, 130, 725, 446.0, 705.9, 718.4, 725.0, 0.7484283005688055, 0.4797055090559824, 0.8239532918371419], "isController": false}, {"data": ["02 Microsoft 365-581", 30, 0, 0.0, 233.76666666666668, 127, 497, 223.5, 360.5000000000001, 444.19999999999993, 497.0, 0.7443614619259111, 45.66667261122001, 0.938205592635784], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 300, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
