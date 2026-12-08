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
var showControllersOnly = true;
var seriesFilter = "^0\d [^-]*(-Aggregated)?$";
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8928571428571429, 1000, 3000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 1000, 3000, "03 Windows-660"], "isController": false}, {"data": [1.0, 1000, 3000, "02 Microsoft 365"], "isController": true}, {"data": [0.5, 1000, 3000, "04 Edge-708"], "isController": false}, {"data": [0.8333333333333334, 1000, 3000, "04 Edge-708-2"], "isController": false}, {"data": [0.8333333333333334, 1000, 3000, "01 Головна сторінка-536"], "isController": false}, {"data": [1.0, 1000, 3000, "01 Головна сторінка-566"], "isController": false}, {"data": [0.8333333333333334, 1000, 3000, "01 Головна сторінка"], "isController": true}, {"data": [1.0, 1000, 3000, "03 Windows"], "isController": true}, {"data": [0.5, 1000, 3000, "04 Edge"], "isController": true}, {"data": [1.0, 1000, 3000, "02 Microsoft 365-647"], "isController": false}, {"data": [1.0, 1000, 3000, "04 Edge-708-0"], "isController": false}, {"data": [1.0, 1000, 3000, "02 Microsoft 365-648"], "isController": false}, {"data": [1.0, 1000, 3000, "04 Edge-708-1"], "isController": false}, {"data": [1.0, 1000, 3000, "02 Microsoft 365-581"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 30, 0, 0.0, 499.4, 21, 2270, 239.5, 1362.7000000000003, 2101.1499999999996, 2270.0, 0.6052169702838468, 11.505190365954528, 0.854711361939922], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["03 Windows-660", 3, 0, 0.0, 92.33333333333333, 87, 97, 93.0, 97.0, 97.0, 97.0, 0.08841211835435576, 2.163218901037369, 0.11091806775315335], "isController": false}, {"data": ["02 Microsoft 365", 3, 0, 0.0, 674.6666666666666, 476, 916, 632.0, 916.0, 916.0, 916.0, 0.08631354834997268, 6.189316405688063, 0.301282610337486], "isController": true}, {"data": ["04 Edge-708", 3, 0, 0.0, 1869.0, 1374, 2270, 1963.0, 2270.0, 2270.0, 2270.0, 0.08518371287409847, 2.911386311687205, 0.3022191688199216], "isController": false}, {"data": ["04 Edge-708-2", 3, 0, 0.0, 933.6666666666666, 714, 1157, 930.0, 1157.0, 1157.0, 1157.0, 0.08775778850372971, 2.867211496270294, 0.0988417800204768], "isController": false}, {"data": ["01 Головна сторінка-536", 3, 0, 0.0, 466.66666666666663, 66, 1261, 73.0, 1261.0, 1261.0, 1261.0, 0.08441193021947102, 2.060728228756331, 0.08413715180078785], "isController": false}, {"data": ["01 Головна сторінка-566", 3, 0, 0.0, 24.333333333333332, 21, 28, 24.0, 28.0, 28.0, 28.0, 0.08745845723281441, 0.10120924982508309, 0.11236931337822868], "isController": false}, {"data": ["01 Головна сторінка", 3, 0, 0.0, 491.0, 90, 1282, 101.0, 1282.0, 1282.0, 1282.0, 0.08425073017299484, 2.1542900735087622, 0.19222440357503934], "isController": true}, {"data": ["03 Windows", 3, 0, 0.0, 92.33333333333333, 87, 97, 93.0, 97.0, 97.0, 97.0, 0.08841211835435576, 2.163218901037369, 0.11091806775315335], "isController": true}, {"data": ["04 Edge", 3, 0, 0.0, 1869.0, 1374, 2270, 1963.0, 2270.0, 2270.0, 2270.0, 0.08520548723337783, 2.912130509954841, 0.3022964210145133], "isController": true}, {"data": ["02 Microsoft 365-647", 3, 0, 0.0, 121.66666666666667, 71, 205, 89.0, 205.0, 205.0, 205.0, 0.08785287571746515, 0.28683735138221855, 0.10898675434871734], "isController": false}, {"data": ["04 Edge-708-0", 3, 0, 0.0, 516.0, 190, 767, 591.0, 767.0, 767.0, 767.0, 0.08814714697067638, 0.07687051000470119, 0.11641047371745901], "isController": false}, {"data": ["02 Microsoft 365-648", 3, 0, 0.0, 235.66666666666666, 171, 319, 217.0, 319.0, 319.0, 319.0, 0.08781173164734808, 0.6222284422198805, 0.08689702610935487], "isController": false}, {"data": ["04 Edge-708-1", 3, 0, 0.0, 417.3333333333333, 262, 521, 469.0, 521.0, 521.0, 521.0, 0.08893368511546557, 0.05636519691400113, 0.09790811297542466], "isController": false}, {"data": ["02 Microsoft 365-581", 3, 0, 0.0, 317.3333333333333, 170, 392, 390.0, 392.0, 392.0, 392.0, 0.087070091423596, 5.342311302786243, 0.1097445943984908], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 30, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
