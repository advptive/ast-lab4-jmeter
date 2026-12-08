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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7823809523809524, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "03 Windows-660"], "isController": false}, {"data": [0.6133333333333333, 500, 1500, "02 Microsoft 365"], "isController": true}, {"data": [0.16, 500, 1500, "04 Edge-708"], "isController": false}, {"data": [0.6733333333333333, 500, 1500, "04 Edge-708-2"], "isController": false}, {"data": [0.9933333333333333, 500, 1500, "01 Головна сторінка-536"], "isController": false}, {"data": [1.0, 500, 1500, "01 Головна сторінка-566"], "isController": false}, {"data": [0.9933333333333333, 500, 1500, "01 Головна сторінка"], "isController": true}, {"data": [1.0, 500, 1500, "03 Windows"], "isController": true}, {"data": [0.16, 500, 1500, "04 Edge"], "isController": true}, {"data": [1.0, 500, 1500, "02 Microsoft 365-647"], "isController": false}, {"data": [0.62, 500, 1500, "04 Edge-708-0"], "isController": false}, {"data": [0.9933333333333333, 500, 1500, "02 Microsoft 365-648"], "isController": false}, {"data": [0.76, 500, 1500, "04 Edge-708-1"], "isController": false}, {"data": [0.9866666666666667, 500, 1500, "02 Microsoft 365-581"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 750, 0, 0.0, 436.2906666666667, 20, 5263, 200.5, 1046.8, 1802.4499999999985, 2267.710000000001, 10.434492257606745, 198.36081191653798, 14.736002998177444], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["03 Windows-660", 75, 0, 0.0, 95.5066666666667, 73, 228, 90.0, 110.4, 124.60000000000007, 228.0, 1.328327016400411, 32.50061642675605, 1.6664623441429633], "isController": false}, {"data": ["02 Microsoft 365", 75, 0, 0.0, 596.2800000000002, 399, 996, 559.0, 826.8, 871.4000000000001, 996.0, 1.311739191269064, 94.04558539640757, 4.578704214836645], "isController": true}, {"data": ["04 Edge-708", 75, 0, 0.0, 1761.7333333333331, 637, 5263, 1791.0, 2227.2, 2422.6, 5263.0, 1.2940181852688968, 44.23486591814903, 4.59098444050967], "isController": false}, {"data": ["04 Edge-708-2", 75, 0, 0.0, 615.16, 20, 1209, 718.0, 1016.2, 1073.4, 1209.0, 1.3188436378982906, 43.08754896207005, 1.4854163369557571], "isController": false}, {"data": ["01 Головна сторінка-536", 75, 0, 0.0, 114.85333333333334, 56, 969, 92.0, 163.60000000000002, 205.20000000000002, 969.0, 1.3017669316485576, 31.779961521939114, 1.2975294090845975], "isController": false}, {"data": ["01 Головна сторінка-566", 75, 0, 0.0, 33.426666666666684, 21, 112, 27.0, 60.00000000000003, 77.40000000000008, 112.0, 1.3232881062865005, 1.531344146435062, 1.7002012224976621], "isController": false}, {"data": ["01 Головна сторінка", 75, 0, 0.0, 148.28000000000003, 80, 990, 129.0, 201.8, 234.00000000000006, 990.0, 1.3005028611062943, 33.254078295691, 2.967195492673834], "isController": true}, {"data": ["03 Windows", 75, 0, 0.0, 95.5066666666667, 73, 228, 90.0, 110.4, 124.60000000000007, 228.0, 1.3285623184298165, 32.50637363933076, 1.6667575440196982], "isController": true}, {"data": ["04 Edge", 75, 0, 0.0, 1761.7333333333331, 637, 5263, 1791.0, 2227.2, 2422.6, 5263.0, 1.2943084941152105, 44.24478986901598, 4.592014413203673], "isController": true}, {"data": ["02 Microsoft 365-647", 75, 0, 0.0, 133.81333333333336, 68, 212, 109.0, 194.0, 199.20000000000005, 212.0, 1.32342820843112, 4.321544528947786, 1.6417919603942053], "isController": false}, {"data": ["04 Edge-708-0", 75, 0, 0.0, 609.0400000000002, 225, 848, 674.0, 764.0, 791.4000000000001, 848.0, 1.312933267978433, 1.1449701252975981, 1.733909592509278], "isController": false}, {"data": ["02 Microsoft 365-648", 75, 0, 0.0, 221.55999999999997, 141, 553, 204.0, 315.8, 445.0000000000001, 553.0, 1.3244097547193134, 9.376389940445709, 1.3106138197743207], "isController": false}, {"data": ["04 Edge-708-1", 75, 0, 0.0, 536.9066666666666, 139, 3525, 487.0, 719.2, 763.6, 3525.0, 1.3248308632597905, 0.8496685438783982, 1.4585214777163449], "isController": false}, {"data": ["02 Microsoft 365-581", 75, 0, 0.0, 240.90666666666664, 124, 708, 221.0, 323.4000000000002, 383.80000000000007, 708.0, 1.317037193130334, 80.80055762805992, 1.6600156288413586], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 750, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
