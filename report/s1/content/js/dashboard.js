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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7023809523809523, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "03 Windows-660"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "02 Microsoft 365"], "isController": true}, {"data": [0.0, 500, 1500, "04 Edge-708"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "04 Edge-708-2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "01 Головна сторінка-536"], "isController": false}, {"data": [1.0, 500, 1500, "01 Головна сторінка-566"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "01 Головна сторінка"], "isController": true}, {"data": [1.0, 500, 1500, "03 Windows"], "isController": true}, {"data": [0.0, 500, 1500, "04 Edge"], "isController": true}, {"data": [1.0, 500, 1500, "02 Microsoft 365-647"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "04 Edge-708-0"], "isController": false}, {"data": [1.0, 500, 1500, "02 Microsoft 365-648"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "04 Edge-708-1"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "02 Microsoft 365-581"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 30, 0, 0.0, 523.1, 28, 2107, 315.5, 1653.2000000000012, 1937.6, 2107.0, 0.5962199654192419, 11.333167250879425, 0.8420054355386848], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["03 Windows-660", 3, 0, 0.0, 126.0, 100, 169, 109.0, 169.0, 169.0, 169.0, 0.08951215873489482, 2.190163219826943, 0.1122981314336864], "isController": false}, {"data": ["02 Microsoft 365", 3, 0, 0.0, 933.0, 584, 1620, 595.0, 1620.0, 1620.0, 1620.0, 0.08576084159972557, 6.14834325240845, 0.29935335432091703], "isController": true}, {"data": ["04 Edge-708", 3, 0, 0.0, 1870.3333333333333, 1705, 2107, 1799.0, 2107.0, 2107.0, 2107.0, 0.08445708172630274, 2.8864692277103683, 0.2996411893668534], "isController": false}, {"data": ["04 Edge-708-2", 3, 0, 0.0, 713.6666666666666, 453, 965, 723.0, 965.0, 965.0, 965.0, 0.08778346744696415, 2.867393242501829, 0.09887070226773959], "isController": false}, {"data": ["01 Головна сторінка-536", 3, 0, 0.0, 394.0, 99, 965, 118.0, 965.0, 965.0, 965.0, 0.08483443146791846, 2.071097881260074, 0.08455827771965048], "isController": false}, {"data": ["01 Головна сторінка-566", 3, 0, 0.0, 39.666666666666664, 28, 55, 36.0, 55.0, 55.0, 55.0, 0.08714343809911114, 0.10084470131586591, 0.11196456711497124], "isController": false}, {"data": ["01 Головна сторінка", 3, 0, 0.0, 433.66666666666663, 154, 993, 154.0, 993.0, 993.0, 993.0, 0.08465011286681716, 2.164557394540068, 0.1931356253527088], "isController": true}, {"data": ["03 Windows", 3, 0, 0.0, 126.0, 100, 169, 109.0, 169.0, 169.0, 169.0, 0.08951215873489482, 2.190163219826943, 0.1122981314336864], "isController": true}, {"data": ["04 Edge", 3, 0, 0.0, 1870.3333333333333, 1705, 2107, 1799.0, 2107.0, 2107.0, 2107.0, 0.08445945945945946, 2.886550490920608, 0.29964962521114863], "isController": true}, {"data": ["02 Microsoft 365-647", 3, 0, 0.0, 105.33333333333333, 76, 157, 83.0, 157.0, 157.0, 157.0, 0.08918485046673405, 0.29118621425173913, 0.11063914880492301], "isController": false}, {"data": ["04 Edge-708-0", 3, 0, 0.0, 700.3333333333334, 457, 840, 804.0, 840.0, 840.0, 840.0, 0.08857134421776741, 0.07724043983053348, 0.11697068473030024], "isController": false}, {"data": ["02 Microsoft 365-648", 3, 0, 0.0, 187.66666666666666, 141, 276, 146.0, 276.0, 276.0, 276.0, 0.089227291654274, 0.6314747877134019, 0.08829784069954197], "isController": false}, {"data": ["04 Edge-708-1", 3, 0, 0.0, 454.0, 140, 684, 538.0, 684.0, 684.0, 684.0, 0.08889415669076685, 0.05691888223005808, 0.097864595679744], "isController": false}, {"data": ["02 Microsoft 365-581", 3, 0, 0.0, 640.0, 355, 1187, 378.0, 1187.0, 1187.0, 1187.0, 0.08634832915983076, 5.297436264139539, 0.10883487321187], "isController": false}]}, function(index, item){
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
